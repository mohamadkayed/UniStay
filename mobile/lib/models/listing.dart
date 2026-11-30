import 'cost_breakdown.dart';

// How far a dorm is from one campus (campusId is a row of GET /universities)
class NearbyCampus {
  final String campusId;
  final double distanceKm;
  NearbyCampus({required this.campusId, required this.distanceKm});
}

class Listing {
  final String id;
  final String title;
  final String description;
  final String address;
  final String city;
  final double rent;
  final double deposit;
  final String roomType;
  final String genderPolicy; // 'boys' or 'girls'
  final List<String> amenities;
  final List<String> photoUrls; // full urls: the server builds them
  final double ratingAvg;
  final double? distanceKm; // only when the search has a university
  final String status; // draft, pending, approved, rejected
  final bool isAvailable;
  final CostBreakdown cost;
  final int capacity;
  final int minLeaseMonths;
  final int ratingCount;
  final List<NearbyCampus> nearbyCampuses;
  final String ownerId;
  final String ownerName;
  final bool ownerVerified;
  final DateTime? ownerSince;

  // Only the owner's endpoints send these
  final int viewsCount;
  final int requestCount;
  final int availableRooms;
  final DateTime? lastConfirmedAt;
  final DateTime? submittedAt;
  final bool isHiddenNow; // live, but students cannot see it (hidden by an admin or not confirmed for 60 days)
  final String availableFrom; // yyyy-MM-dd or ''
  final String bathroom; // private, shared or ''
  final String propertyType;
  final List<String> rules;
  final String? adminFeedback; // why the admin rejected it
  final double? lat;
  final double? lng;
  final String? universityId; // the nearest campus the owner chose
  final String? proofName; // the name of the deed or lease the owner uploaded (the file itself is private)

  Listing({
    required this.id,
    required this.title,
    required this.description,
    required this.address,
    required this.city,
    required this.rent,
    required this.deposit,
    required this.roomType,
    required this.genderPolicy,
    required this.amenities,
    required this.photoUrls,
    required this.ratingAvg,
    required this.distanceKm,
    required this.status,
    required this.isAvailable,
    required this.cost,
    this.capacity = 1,
    this.minLeaseMonths = 0,
    this.ratingCount = 0,
    this.nearbyCampuses = const [],
    this.ownerId = '',
    this.ownerName = '',
    this.ownerVerified = false,
    this.ownerSince,
    this.viewsCount = 0,
    this.requestCount = 0,
    this.availableRooms = 0,
    this.lastConfirmedAt,
    this.submittedAt,
    this.isHiddenNow = false,
    this.availableFrom = '',
    this.bathroom = '',
    this.propertyType = '',
    this.rules = const [],
    this.adminFeedback,
    this.lat,
    this.lng,
    this.universityId,
    this.proofName,
  });

  String? get coverUrl => photoUrls.isEmpty ? null : photoUrls.first;

  // The name of a photo file, which the delete endpoint needs ("abc.jpg")
  static String fileNameOf(String url) => url.split('/').last;

  // What the owner needs to see in the status pill
  String get ownerStatus => status == 'approved' && isHiddenNow ? 'hidden' : status;

  // adminFeedback is newest first. We want the message of the latest "rejected" entry.
  static String? _latestFeedback(dynamic list) {
    for (final entry in (list as List?) ?? []) {
      if (entry is Map && entry['status'] == 'rejected' && (entry['message']?.toString() ?? '').isNotEmpty) {
        return entry['message'].toString();
      }
    }
    return null;
  }

  factory Listing.fromJson(Map<String, dynamic> json) {
    final location = (json['location'] as Map?) ?? {};
    final rent = (json['rent'] ?? 0).toDouble();
    final extras = ((json['extraCosts'] as List?) ?? [])
        .map((item) => CostItem.fromJson(Map<String, dynamic>.from(item as Map)))
        .toList();

    // The cover photo goes first
    final owner = json['owner'] is Map ? json['owner'] as Map : {};
    final ratings = (json['ratings'] as Map?) ?? {};
    final photos = ((json['photos'] as List?) ?? []).whereType<Map>().toList();
    photos.sort((first, second) => (second['isCover'] == true ? 1 : 0) - (first['isCover'] == true ? 1 : 0));

    return Listing(
      id: json['_id']?.toString() ?? '',
      title: json['title']?.toString() ?? '',
      description: json['description']?.toString() ?? '',
      address: location['address']?.toString() ?? '',
      city: location['city']?.toString() ?? '',
      rent: rent,
      deposit: (json['deposit'] ?? 0).toDouble(),
      roomType: json['roomType']?.toString() ?? '',
      genderPolicy: json['genderPolicy']?.toString() ?? '',
      amenities: ((json['amenities'] as List?) ?? []).map((item) => item.toString()).toList(),
      photoUrls: photos.map((photo) => photo['url'].toString()).toList(),
      ratingAvg: (json['ratingAvg'] ?? 0).toDouble(),
      distanceKm: json['distanceKm'] == null ? null : (json['distanceKm'] as num).toDouble(),
      status: json['status']?.toString() ?? '',
      isAvailable: json['availability'] == null || json['availability'] == 'available',
      cost: CostBreakdown.fromJson(
        Map<String, dynamic>.from((json['costSummary'] as Map?) ?? {}),
        rent: rent,
        extras: extras,
      ),
      capacity: (json['capacity'] ?? 1).toInt(),
      minLeaseMonths: (json['minLeaseMonths'] ?? 0).toInt(),
      ratingCount: (ratings['count'] ?? 0).toInt(),
      nearbyCampuses: ((json['nearbyCampuses'] as List?) ?? [])
          .map((item) => NearbyCampus(campusId: item['campus'].toString(), distanceKm: (item['distanceKm'] as num).toDouble()))
          .toList(),
      ownerId: owner['_id']?.toString() ?? '',
      ownerName: owner['fullName']?.toString() ?? '',
      ownerVerified: owner['isVerified'] == true,
      ownerSince: DateTime.tryParse(owner['createdAt']?.toString() ?? ''),
      viewsCount: (json['viewsCount'] ?? 0).toInt(),
      requestCount: (json['requestCount'] ?? 0).toInt(),
      availableRooms: (json['availableRooms'] ?? 0).toInt(),
      lastConfirmedAt: DateTime.tryParse(json['lastConfirmedAt']?.toString() ?? ''),
      submittedAt: DateTime.tryParse(json['submittedAt']?.toString() ?? ''),
      isHiddenNow: json['isHiddenNow'] == true || json['isHidden'] == true,
      availableFrom: json['availableFrom'] == null ? '' : json['availableFrom'].toString().split('T').first,
      bathroom: json['bathroom']?.toString() ?? '',
      propertyType: json['propertyType']?.toString() ?? '',
      rules: ((json['rules'] as List?) ?? []).map((item) => item.toString()).toList(),
      adminFeedback: _latestFeedback(json['adminFeedback']),
      lat: (location['lat'] as num?)?.toDouble(),
      lng: (location['lng'] as num?)?.toDouble(),
      universityId: json['university']?.toString(),
      proofName: json['proof'] is Map ? (json['proof'] as Map)['name']?.toString() : null,
    );
  }
}
