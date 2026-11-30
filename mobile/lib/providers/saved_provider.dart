import 'package:flutter/foundation.dart';
import '../core/api/api_client.dart';
import '../services/wishlist_service.dart';

// Which dorms the student saved (the hearts). A tap changes the heart at once,
// then asks the server. If the server refuses, the heart goes back.
class SavedProvider extends ChangeNotifier {
  final WishlistService _service = WishlistService();

  final Set<String> savedIds = {};
  bool isLoaded = false;

  int get count => savedIds.length;
  bool isSaved(String listingId) => savedIds.contains(listingId);

  Future<void> load({bool force = false}) async {
    if (isLoaded && !force) return;
    try {
      final listings = await _service.getSaved();
      savedIds
        ..clear()
        ..addAll(listings.map((listing) => listing.id));
      isLoaded = true;
      notifyListeners();
    } on ApiException {
      // The hearts stay empty. The Saved screen shows the error when it loads the list itself.
    }
  }

  // Returns an error message, or null when it worked
  Future<String?> toggle(String listingId) async {
    final wasSaved = isSaved(listingId);
    if (wasSaved) {
      savedIds.remove(listingId);
    } else {
      savedIds.add(listingId);
    }
    notifyListeners();

    try {
      await _service.toggle(listingId);
      return null;
    } on ApiException catch (error) {
      if (wasSaved) {
        savedIds.add(listingId);
      } else {
        savedIds.remove(listingId);
      }
      notifyListeners();
      return error.message;
    }
  }

  void reset() {
    savedIds.clear();
    isLoaded = false;
  }
}
