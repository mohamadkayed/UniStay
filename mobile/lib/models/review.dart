class Review {
  final String id;
  final String studentName;
  final String listingId; // only in the owner's list
  final String listingTitle;
  final int overall;
  final String comment;
  final String? ownerReply;
  final DateTime createdAt;

  Review({
    required this.id,
    required this.studentName,
    this.listingId = '',
    this.listingTitle = '',
    required this.overall,
    required this.comment,
    required this.ownerReply,
    required this.createdAt,
  });

  factory Review.fromJson(Map<String, dynamic> json) {
    final reply = json['ownerReply'];
    return Review(
      id: json['_id']?.toString() ?? '',
      studentName: ((json['student'] as Map?) ?? {})['fullName']?.toString() ?? '',
      listingId: ((json['listing'] as Map?) ?? {})['_id']?.toString() ?? '',
      listingTitle: ((json['listing'] as Map?) ?? {})['title']?.toString() ?? '',
      overall: (json['overall'] ?? 0).toInt(),
      comment: json['comment']?.toString() ?? '',
      ownerReply: reply is Map ? reply['text']?.toString() : reply?.toString(),
      createdAt: DateTime.tryParse(json['createdAt']?.toString() ?? '') ?? DateTime.now(),
    );
  }
}
