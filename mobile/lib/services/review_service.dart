import '../core/api/api_client.dart';
import '../models/my_review.dart';

// Student writes a review: POST /api/dorms/:id/reviews. Owner replies: POST /api/reviews/:id/reply.
class ReviewService {
  // rating is 1 to 5. The four small ratings are optional: the server refuses a null, so they are left out.
  // stayedIn is optional text like "Fall 2025".
  Future<void> write(
    String listingId, {
    required int rating,
    int? cleanliness,
    int? value,
    int? location,
    int? owner,
    required String comment,
    String? stayedIn,
  }) async {
    await ApiClient.post('/dorms/$listingId/reviews', body: {
      'rating': rating,
      'cleanliness': ?cleanliness,
      'value': ?value,
      'location': ?location,
      'owner': ?owner,
      'comment': comment,
      'stayedIn': ?stayedIn,
    });
  }

  Future<List<MyReview>> getMine() async {
    final data = await ApiClient.get('/users/me/reviews');
    return (data['reviews'] as List).map((item) => MyReview.fromJson(Map<String, dynamic>.from(item))).toList();
  }

  Future<void> reply(String reviewId, String text) async {
    await ApiClient.post('/reviews/$reviewId/reply', body: {'text': text});
  }
}
