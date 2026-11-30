import 'package:flutter/foundation.dart';
import '../core/api/api_client.dart';
import '../services/listing_service.dart';
import '../services/profile_service.dart';

// The student's profile (name, campus, housing preferences) and the list of universities.
// Loaded once and shared by Home, Search and Profile.
class ProfileProvider extends ChangeNotifier {
  final ProfileService _profileService = ProfileService();
  final ListingService _listingService = ListingService();

  Map<String, dynamic> profile = {};
  List<Map<String, dynamic>> universities = [];
  bool isLoading = false;
  bool isLoaded = false;
  String? errorMessage;

  String get firstName => (profile['fullName']?.toString() ?? '').split(' ').first;
  String? get universityId => profile['university']?.toString();
  Map<String, dynamic> get preferences => Map<String, dynamic>.from((profile['preferences'] as Map?) ?? {});

  Map<String, dynamic>? universityById(String? id) {
    for (final university in universities) {
      if (university['_id'].toString() == id) return university;
    }
    return null;
  }

  // "AUB" for the student's campus (or the name when there is no short name)
  String shortNameOf(String? id) {
    final university = universityById(id);
    return (university?['shortName'] ?? university?['name'] ?? 'your university').toString();
  }

  Future<void> load({bool force = false}) async {
    if (isLoading || (isLoaded && !force)) return;
    isLoading = true;
    errorMessage = null;
    notifyListeners();
    try {
      final results = await Future.wait([_profileService.getMyProfile(), _listingService.getUniversities()]);
      profile = results[0] as Map<String, dynamic>;
      universities = results[1] as List<Map<String, dynamic>>;
      isLoaded = true;
    } on ApiException catch (error) {
      errorMessage = error.message;
    }
    isLoading = false;
    notifyListeners();
  }

  // After a save: the server sends the updated profile, so every screen shows the new values
  void setProfile(Map<String, dynamic> newProfile) {
    profile = newProfile;
    notifyListeners();
  }

  // Called when the user logs out, so the next user does not see this data
  void reset() {
    profile = {};
    universities = [];
    isLoaded = false;
    isLoading = false;
    errorMessage = null;
  }
}
