import 'package:flutter/material.dart';

// Label and icon for each amenity key the server sends. Unknown keys still show, with a check icon.
class AmenityInfo {
  static const _known = {
    'wifi': ('Wi-Fi', Icons.wifi),
    'generator': ('Generator', Icons.electrical_services),
    '24/7 electricity': ('24/7 electricity', Icons.bolt),
    'Water tank': ('Water tank', Icons.water_drop_outlined),
    'furnished': ('Furnished', Icons.chair_outlined),
    'ac': ('Air conditioning', Icons.ac_unit),
    'Heating': ('Heating', Icons.whatshot_outlined),
    'laundry': ('Laundry', Icons.local_laundry_service_outlined),
    'kitchen': ('Shared kitchen', Icons.kitchen_outlined),
    'parking': ('Parking', Icons.local_parking),
    'security': ('Security', Icons.shield_outlined),
    'Elevator': ('Elevator', Icons.elevator_outlined),
    'Study room': ('Study room', Icons.menu_book_outlined),
    'Cleaning service': ('Cleaning service', Icons.cleaning_services_outlined),
  };

  // Every amenity key an owner can choose
  static List<String> get keys => _known.keys.toList();

  static String label(String key) => _known[key]?.$1 ?? key;
  static IconData icon(String key) => _known[key]?.$2 ?? Icons.check_circle_outline;
}
