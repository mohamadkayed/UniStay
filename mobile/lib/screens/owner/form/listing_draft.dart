import 'package:flutter/material.dart';
import '../../../core/utils/city_centers.dart';
import '../../../models/listing.dart';

// A cost the owner added with "Add another cost"
class CustomCost {
  final TextEditingController name = TextEditingController();
  final TextEditingController amount = TextEditingController();
}

// Everything the 7-step form holds. The screen keeps one of these and the steps edit it.
class ListingDraft {
  // The 4 costs every owner sees. The name is how the server saves it (same as the website).
  static const fixedCosts = {'Generator': 'Generator (5A)', 'Electricity': 'Electricity (EDL)', 'Water': 'Water', 'Internet': 'Internet'};

  final TextEditingController title = TextEditingController();
  final TextEditingController description = TextEditingController();
  final TextEditingController rent = TextEditingController();
  final TextEditingController deposit = TextEditingController();
  final TextEditingController street = TextEditingController();
  final TextEditingController building = TextEditingController();

  String? propertyType;
  String? city;
  String? universityId;
  String? genderPolicy;
  String? minLease; // months, as text
  String availableFrom = ''; // yyyy-MM-dd
  String? roomType;
  String? bathroom;
  int capacity = 1;
  int availableRooms = 0;
  Set<String> amenities = {};
  Set<String> rules = {};
  List<String> photoUrls = [];
  double? lat;
  double? lng;
  String? proofName;

  // "Included" switch and the $ input of each fixed cost
  final Map<String, bool> isIncluded = {for (final name in fixedCosts.keys) name: false};
  final Map<String, TextEditingController> costAmounts = {for (final name in fixedCosts.keys) name: TextEditingController()};
  final List<CustomCost> customCosts = [];

  void dispose() {
    for (final controller in [title, description, rent, deposit, street, building, ...costAmounts.values]) {
      controller.dispose();
    }
    for (final cost in customCosts) {
      cost.name.dispose();
      cost.amount.dispose();
    }
  }

  static double? parseMoney(String text) => double.tryParse(text.trim());

  String _numberText(double value) => value == value.roundToDouble() ? value.round().toString() : value.toString();

  // Fills the form from a listing (edit mode)
  void fillFrom(Listing listing) {
    title.text = listing.title;
    description.text = listing.description;
    rent.text = _numberText(listing.rent);
    deposit.text = _numberText(listing.deposit);
    street.text = listing.address;
    propertyType = ['dorm', 'apartment', 'studio'].contains(listing.propertyType) ? listing.propertyType : null;
    city = listing.city.isEmpty ? null : listing.city;
    universityId = listing.universityId;
    genderPolicy = listing.genderPolicy.isEmpty ? null : listing.genderPolicy;
    minLease = listing.minLeaseMonths > 0 ? '${listing.minLeaseMonths}' : null;
    availableFrom = listing.availableFrom;
    roomType = listing.roomType.isEmpty ? null : listing.roomType;
    bathroom = listing.bathroom.isEmpty ? null : listing.bathroom;
    capacity = listing.capacity < 1 ? 1 : listing.capacity;
    availableRooms = listing.availableRooms;
    amenities = {...listing.amenities};
    rules = {...listing.rules};
    photoUrls = [...listing.photoUrls];
    lat = listing.lat;
    lng = listing.lng;
    proofName = listing.proofName;

    // A cost that is not on the listing counts as "included in the rent"
    for (final name in fixedCosts.keys) {
      isIncluded[name] = true;
    }
    for (final cost in listing.cost.extras) {
      final fixedName = fixedCosts.keys.where((name) => cost.name.toLowerCase().contains(name.toLowerCase())).firstOrNull;
      if (fixedName != null && isIncluded[fixedName] == true) {
        isIncluded[fixedName] = false;
        costAmounts[fixedName]!.text = _numberText(cost.amount);
      } else {
        customCosts.add(CustomCost()
          ..name.text = cost.name
          ..amount.text = _numberText(cost.amount));
      }
    }
  }

  // The monthly extra costs as the server wants them. Included costs are left out.
  List<Map<String, dynamic>> costsForServer() {
    final list = <Map<String, dynamic>>[];
    for (final name in fixedCosts.keys) {
      final amount = parseMoney(costAmounts[name]!.text);
      if (isIncluded[name] == false && amount != null && amount >= 0) list.add({'name': name, 'amount': amount, 'frequency': 'monthly'});
    }
    for (final cost in customCosts) {
      final amount = parseMoney(cost.amount.text);
      if (cost.name.text.trim().isNotEmpty && amount != null && amount >= 0) {
        list.add({'name': cost.name.text.trim(), 'amount': amount, 'frequency': 'monthly'});
      }
    }
    return list;
  }

  // The body of POST / PUT /owner/listings. Empty or wrong values are left out, because the server checks every sent field.
  Map<String, dynamic> toBody() {
    final rentValue = parseMoney(rent.text);
    final depositValue = parseMoney(deposit.text);
    final street = this.street.text.trim();
    final address = [street, building.text.trim()].where((part) => part.isNotEmpty).join(', ');
    final center = CityCenters.of(city);

    return {
      if (title.text.trim().length >= 5) 'title': title.text.trim(),
      if (description.text.trim().isNotEmpty) 'description': description.text.trim(),
      'propertyType': ?propertyType,
      'genderPolicy': ?genderPolicy,
      'university': ?universityId,
      'roomType': ?roomType,
      'bathroom': ?bathroom,
      if (availableFrom.isNotEmpty) 'availableFrom': availableFrom,
      if (rentValue != null && rentValue > 0) 'rent': rentValue,
      if (depositValue != null && depositValue >= 0) 'deposit': depositValue,
      if (minLease != null) 'minLeaseMonths': int.parse(minLease!),
      'capacity': capacity,
      'availableRooms': availableRooms > 0 && availableRooms <= capacity ? availableRooms : capacity,
      'amenities': amenities.toList(),
      'rules': rules.toList(),
      'extraCosts': costsForServer(),
      if (city != null)
        'location': {
          'city': city,
          if (address.length >= 3) 'address': address,
          // The saved position is kept, unless the owner has no position yet
          if ((lat ?? center?.$1) != null) 'lat': lat ?? center!.$1,
          if ((lng ?? center?.$2) != null) 'lng': lng ?? center!.$2,
        },
    };
  }
}
