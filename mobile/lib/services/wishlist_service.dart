import '../core/api/api_client.dart';
import '../models/listing.dart';

// Calls /api/users/saved (students only)
class WishlistService {
  Future<List<Listing>> getSaved() async {
    final data = await ApiClient.get('/users/saved');
    final list = data is List ? data : (data['items'] ?? data['dorms'] ?? []) as List;
    return list.map((item) => Listing.fromJson(Map<String, dynamic>.from(item))).toList();
  }

  // Saves the dorm, or removes it if it was already saved. Returns true when it is now saved.
  Future<bool> toggle(String listingId) async {
    final data = await ApiClient.post('/users/saved/$listingId');
    return data['saved'] == true;
  }
}
