import 'package:flutter/material.dart';

// The values the filter sheet can pick, and the words the server understands
class FilterOptions {
  static const double rentMin = 100;
  static const double rentMax = 900;
  static const double totalMin = 200;
  static const double totalMax = 1200; // the slider at its maximum means "no limit"

  // label -> key the server expects
  static const roomTypes = {'Single': 'single', 'Shared': 'shared', 'Studio': 'Studio'};

  // minutes -> label ("Any" is null)
  static const commuteMinutes = <int?>[10, 15, 30, null];

  // key the server expects -> label and icon
  static const amenities = {
    'wifi': ('Wi-Fi', Icons.wifi),
    '24/7 electricity': ('24/7 electricity', Icons.bolt),
    'ac': ('Air conditioning', Icons.ac_unit),
    'laundry': ('Laundry', Icons.local_laundry_service_outlined),
    'Study room': ('Study desk', Icons.menu_book_outlined),
  };

  // How the user picks the order, and what the server calls it
  static const sorts = {
    'best': 'Best match',
    'total_asc': 'Lowest total cost',
    'price_asc': 'Lowest rent',
    'distance': 'Closest',
    'rating': 'Highest rated',
  };
}

// One filter chip shown under the search bar. id says which filter to remove.
class FilterChipInfo {
  final String id;
  final String label;
  const FilterChipInfo(this.id, this.label);
}

// The filters of the search. The filter sheet works on a copy until "Show homes" is pressed.
class SearchFilters {
  RangeValues rent = const RangeValues(FilterOptions.rentMin, FilterOptions.rentMax);
  double maxTotal = FilterOptions.totalMax;
  String? roomType;
  int? commuteMinutes; // null = any
  Set<String> amenities = {};

  SearchFilters copy() {
    return SearchFilters()
      ..rent = rent
      ..maxTotal = maxTotal
      ..roomType = roomType
      ..commuteMinutes = commuteMinutes
      ..amenities = {...amenities};
  }

  bool get hasRent => rent.start > FilterOptions.rentMin || rent.end < FilterOptions.rentMax;
  bool get hasMaxTotal => maxTotal < FilterOptions.totalMax;

  // One chip for each active filter
  List<FilterChipInfo> get chips {
    final list = <FilterChipInfo>[];
    if (hasRent) list.add(FilterChipInfo('rent', '\$${rent.start.round()} – \$${rent.end.round()}'));
    if (hasMaxTotal) list.add(FilterChipInfo('total', 'Total up to \$${maxTotal.round()}'));
    if (roomType != null) {
      final label = FilterOptions.roomTypes.entries.firstWhere((entry) => entry.value == roomType).key;
      list.add(FilterChipInfo('roomType', label));
    }
    if (commuteMinutes != null) list.add(FilterChipInfo('commute', 'Up to $commuteMinutes min'));
    for (final key in amenities) {
      list.add(FilterChipInfo('amenity:$key', FilterOptions.amenities[key]?.$1 ?? key));
    }
    return list;
  }

  void remove(String id) {
    if (id == 'rent') rent = const RangeValues(FilterOptions.rentMin, FilterOptions.rentMax);
    if (id == 'total') maxTotal = FilterOptions.totalMax;
    if (id == 'roomType') roomType = null;
    if (id == 'commute') commuteMinutes = null;
    if (id.startsWith('amenity:')) amenities.remove(id.substring(8));
  }

  void reset() {
    for (final chip in chips) {
      remove(chip.id);
    }
  }

  // The ?query of GET /api/dorms. Filters left at their start value are not sent.
  Map<String, dynamic> toQuery({String? universityId}) {
    return {
      'university': universityId,
      if (rent.start > FilterOptions.rentMin) 'minRent': rent.start.round(),
      if (rent.end < FilterOptions.rentMax) 'maxRent': rent.end.round(),
      if (hasMaxTotal) 'maxTotal': maxTotal.round(),
      'roomType': roomType,
      // The distance is measured from the university. Walking is about 12 minutes per km.
      if (commuteMinutes != null && universityId != null) 'maxDistanceKm': commuteMinutes! / 12,
      if (amenities.isNotEmpty) 'amenities': amenities.join(','),
    }..removeWhere((key, value) => value == null);
  }
}
