import '../core/api/api_client.dart';
import '../models/notification_item.dart';

// Calls /api/notifications
class NotificationService {
  Future<({List<NotificationItem> items, int unreadCount})> getAll({int page = 1, int limit = 20}) async {
    final data = await ApiClient.get('/notifications', query: {'page': page, 'limit': limit});
    final items = (data['items'] as List).map((item) => NotificationItem.fromJson(Map<String, dynamic>.from(item))).toList();
    return (items: items, unreadCount: (data['unreadCount'] ?? 0) as int);
  }

  Future<void> markAsRead(String id) async {
    await ApiClient.patch('/notifications/$id/read');
  }

  Future<void> markAllAsRead() async {
    await ApiClient.patch('/notifications/read-all');
  }
}
