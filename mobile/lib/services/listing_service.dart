import '../core/api/api_client.dart';
import '../models/listing.dart';
import '../models/review.dart';

// One page of results: items + paging numbers
class PageResult<T> {
  final List<T> items;
  final int page;
  final int totalPages;
  final int total;
  PageResult({required this.items, required this.page, required this.totalPages, required this.total});
}

// Calls /api/dorms (the student side: only approved listings)
class ListingService {
  Future<PageResult<Listing>> search({Map<String, dynamic>? filters, int page = 1, int limit = 10}) async {
    final data = await ApiClient.get('/dorms', query: {...?filters, 'page': page, 'limit': limit});
    return PageResult(
      items: (data['items'] as List).map((item) => Listing.fromJson(Map<String, dynamic>.from(item))).toList(),
      page: data['page'],
      totalPages: data['totalPages'],
      total: data['total'],
    );
  }

  Future<Listing> getById(String id) async {
    final data = await ApiClient.get('/dorms/$id');
    return Listing.fromJson(Map<String, dynamic>.from(data));
  }

  Future<List<Review>> getReviews(String listingId) async {
    final data = await ApiClient.get('/dorms/$listingId/reviews');
    return (data['items'] as List).map((item) => Review.fromJson(Map<String, dynamic>.from(item))).toList();
  }

  // GET /api/universities: one row per campus
  Future<List<Map<String, dynamic>>> getUniversities() async {
    final data = await ApiClient.get('/universities');
    return (data as List).map((item) => Map<String, dynamic>.from(item)).toList();
  }
}
