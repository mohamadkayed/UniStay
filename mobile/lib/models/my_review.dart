// A review the student wrote (GET /users/me/reviews)
class MyReview {
  final String id;
  final String listingId;
  final String listingTitle;
  final int overall;
  final String comment;
  final String stayedIn;
  final bool isHidden;
  final DateTime createdAt;

  MyReview({
    required this.id,
    required this.listingId,
    required this.listingTitle,
    required this.overall,
    required this.comment,
    required this.stayedIn,
    required this.isHidden,
    required this.createdAt,
  });

  factory MyReview.fromJson(Map<String, dynamic> json) {
    final dorm = (json['dorm'] as Map?) ?? {};
    return MyReview(
      id: json['_id']?.toString() ?? '',
      listingId: dorm['_id']?.toString() ?? '',
      listingTitle: dorm['title']?.toString() ?? '',
      overall: (json['overall'] ?? 0).toInt(),
      comment: json['comment']?.toString() ?? '',
      stayedIn: json['stayedIn']?.toString() ?? '',
      isHidden: json['status'] == 'hidden',
      createdAt: DateTime.tryParse(json['createdAt']?.toString() ?? '') ?? DateTime.now(),
    );
  }
}
