import 'package:dio/dio.dart';
import 'package:image_picker/image_picker.dart';
import '../core/api/api_client.dart';
import '../models/listing.dart';
import '../models/review.dart';
import 'listing_service.dart';

// One page of the owner's listings, plus how many listings are in each status (for the chips)
class OwnerListingsPage {
  final PageResult<Listing> page;
  final Map<String, int> counts;
  OwnerListingsPage(this.page, this.counts);
}

// One page of reviews on the owner's homes, with the numbers of the summary card
class OwnerReviewsPage {
  final List<Review> reviews;
  final Map<String, int> counts; // all, needsReply, replied
  final Map<String, dynamic> summary; // average, count, cleanliness, value, owner, location
  final List<({String id, String title})> listings; // the homes that have reviews
  final int page;
  final int totalPages;

  OwnerReviewsPage({required this.reviews, required this.counts, required this.summary, required this.listings, required this.page, required this.totalPages});
}

// Calls /api/owner/* (owners only)
class OwnerService {
  Future<Map<String, dynamic>> getStats() async {
    final data = await ApiClient.get('/owner/stats');
    return Map<String, dynamic>.from(data);
  }

  // status: draft, pending, approved, rejected, live or hidden. needsConfirmation: live listings not confirmed in 30 days.
  Future<OwnerListingsPage> getMyListings({String? status, bool needsConfirmation = false, int page = 1, int limit = 10}) async {
    final data = await ApiClient.get('/owner/listings', query: {
      'status': status,
      'needsConfirmation': needsConfirmation ? 'true' : null,
      'page': page,
      'limit': limit,
    });
    final counts = <String, int>{};
    (data['counts'] as Map).forEach((key, value) => counts[key.toString()] = (value as num).toInt());
    final result = PageResult(
      items: (data['items'] as List).map((item) => Listing.fromJson(Map<String, dynamic>.from(item))).toList(),
      page: data['page'],
      totalPages: data['totalPages'],
      total: data['total'],
    );
    return OwnerListingsPage(result, counts);
  }

  Future<Listing> getMyListing(String id) async {
    final data = await ApiClient.get('/owner/listings/$id');
    return Listing.fromJson(Map<String, dynamic>.from(data));
  }

  Future<Listing> create(Map<String, dynamic> body) async {
    final data = await ApiClient.post('/owner/listings', body: body);
    return Listing.fromJson(Map<String, dynamic>.from(data));
  }

  // Partial: only the sent fields change
  Future<Listing> update(String id, Map<String, dynamic> body) async {
    final data = await ApiClient.put('/owner/listings/$id', body: body);
    return Listing.fromJson(Map<String, dynamic>.from(data));
  }

  Future<void> delete(String id) async {
    await ApiClient.delete('/owner/listings/$id');
  }

  // Uploads the chosen photos in one request. onProgress is a number from 0 to 1.
  Future<Listing> uploadPhotos(String id, List<XFile> photos, {void Function(double progress)? onProgress}) async {
    final form = FormData();
    for (final photo in photos) {
      form.files.add(MapEntry('photos', await MultipartFile.fromFile(photo.path, filename: photo.name, contentType: DioMediaType.parse(_mimeOf(photo.name)))));
    }
    final data = await ApiClient.upload('/owner/listings/$id/photos', form, onProgress: (sent, total) {
      if (total > 0) onProgress?.call(sent / total);
    });
    return Listing.fromJson(Map<String, dynamic>.from(data));
  }

  // The server accepts only jpg, png and webp, and decides by the type we send
  String _mimeOf(String name) {
    final lower = name.toLowerCase();
    if (lower.endsWith('.png')) return 'image/png';
    if (lower.endsWith('.webp')) return 'image/webp';
    return 'image/jpeg';
  }

  Future<Listing> removePhoto(String id, String fileName) async {
    final data = await ApiClient.delete('/owner/listings/$id/photos/$fileName');
    return Listing.fromJson(Map<String, dynamic>.from(data));
  }

  // The deed or lease of a listing (jpg or png here). It is private: only admins can open it.
  Future<Listing> uploadProof(String id, XFile document) async {
    final form = FormData.fromMap({
      'document': await MultipartFile.fromFile(document.path, filename: document.name, contentType: DioMediaType.parse(_mimeOf(document.name))),
    });
    final data = await ApiClient.upload('/owner/listings/$id/proof', form);
    return Listing.fromJson(Map<String, dynamic>.from(data));
  }

  // needsReply: only the reviews without a reply. listingId: one home only.
  Future<OwnerReviewsPage> getReviews({String? listingId, bool needsReply = false, int page = 1}) async {
    final data = await ApiClient.get('/owner/reviews', query: {
      'listingId': listingId,
      'replied': needsReply ? 'false' : null,
      'page': page,
      'limit': 10,
    });
    final counts = <String, int>{};
    (data['counts'] as Map).forEach((key, value) => counts[key.toString()] = (value as num).toInt());
    return OwnerReviewsPage(
      reviews: (data['items'] as List).map((item) => Review.fromJson(Map<String, dynamic>.from(item))).toList(),
      counts: counts,
      summary: Map<String, dynamic>.from(data['summary'] as Map),
      listings: (data['listings'] as List).map((item) => (id: item['_id'].toString(), title: item['title'].toString())).toList(),
      page: data['page'],
      totalPages: data['totalPages'],
    );
  }

  // { status: unverified | pending | approved | rejected, note }
  Future<Map<String, dynamic>> getVerification() async {
    final data = await ApiClient.get('/owner/verification');
    return Map<String, dynamic>.from(data);
  }

  // The owner's deed or lease (a jpg or png photo here). Only admins can open it.
  Future<Map<String, dynamic>> uploadVerification(XFile document) async {
    final form = FormData.fromMap({
      'document': await MultipartFile.fromFile(document.path, filename: document.name, contentType: DioMediaType.parse(_mimeOf(document.name))),
    });
    final data = await ApiClient.upload('/owner/verification', form);
    return Map<String, dynamic>.from(data);
  }

  // Throws an ApiException whose fieldErrors say what is still missing
  Future<void> submitForReview(String id) async {
    await ApiClient.post('/owner/listings/$id/submit');
  }

  Future<void> confirmAvailability(String id, {required bool isAvailable, required int availableRooms}) async {
    await ApiClient.patch('/owner/listings/$id/availability', body: {'isAvailable': isAvailable, 'availableRooms': availableRooms});
  }
}
