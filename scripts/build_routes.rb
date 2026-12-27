#!/usr/bin/env ruby
# frozen_string_literal: true

# Builds road-following route lines for the road trip maps.
#
# Reads each trip's `route` points from _data/maps/*.yml, asks an OSRM
# routing server for the driving route through those points, and writes
# the line to assets/data/routes/<map>/<trip-id>.geojson. The map page
# draws that file when it exists, and falls back to straight lines
# between the points when it doesn't.
#
# Usage (from the repo root):
#   ruby scripts/build_routes.rb            # every map
#   ruby scripts/build_routes.rb rylee      # one map
#
# Uses OSRM's public demo server by default, which is meant for light use.
# Set OSRM_URL to use another OSRM server.

require 'json'
require 'net/http'
require 'uri'
require 'yaml'
require 'fileutils'

ROOT = File.expand_path('..', __dir__)
OSRM_URL = ENV.fetch('OSRM_URL', 'https://router.project-osrm.org')

def fetch_route(points)
  coords = points.map { |p| format('%.5f,%.5f', p['lng'], p['lat']) }.join(';')
  uri = URI("#{OSRM_URL}/route/v1/driving/#{coords}")
  uri.query = URI.encode_www_form(overview: 'full', geometries: 'geojson')
  request = Net::HTTP::Get.new(uri, 'User-Agent' => 'road-trip-map-builder')
  response = Net::HTTP.start(uri.host, uri.port, use_ssl: uri.scheme == 'https') { |http| http.request(request) }
  raise "HTTP #{response.code} from routing server" unless response.is_a?(Net::HTTPSuccess)

  body = JSON.parse(response.body)
  raise "Routing server said: #{body['code']} #{body['message']}" unless body['code'] == 'Ok'

  body['routes'].first
end

# Drop points that sit almost on top of the previous one, to keep files small.
def thin(coordinates, min_step = 0.002)
  kept = [coordinates.first]
  coordinates[1..-2].each do |lng, lat|
    last_lng, last_lat = kept.last
    kept << [lng, lat] if (lng - last_lng).abs > min_step || (lat - last_lat).abs > min_step
  end
  kept << coordinates.last
  kept.map { |lng, lat| [lng.round(4), lat.round(4)] }
end

only = ARGV.first
Dir[File.join(ROOT, '_data', 'maps', '*.yml')].sort.each do |path|
  map_id = File.basename(path, '.yml')
  next if only && only != map_id

  data = YAML.safe_load_file(path)
  (data['trips'] || []).each do |trip|
    points = trip['route'] || []
    next if points.size < 2

    print "#{map_id}/#{trip['id']}: #{points.size} points... "
    route = fetch_route(points)
    coordinates = thin(route['geometry']['coordinates'])
    feature = {
      type: 'Feature',
      properties: {
        trip: trip['id'],
        miles: (route['distance'] / 1609.344).round,
        hours: (route['duration'] / 3600.0).round(1)
      },
      geometry: { type: 'LineString', coordinates: coordinates }
    }
    out = File.join(ROOT, 'assets', 'data', 'routes', map_id, "#{trip['id']}.geojson")
    FileUtils.mkdir_p(File.dirname(out))
    File.write(out, "#{JSON.generate(feature)}\n")
    puts "#{feature[:properties][:miles]} miles, #{coordinates.size} line points"
    sleep 1 # be gentle with the public demo server
  end
end
