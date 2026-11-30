import '../core/api/api_client.dart';
import '../models/inquiry.dart';
import 'listing_service.dart';

// Calls /api/requests/* (student) and /api/owner/requests (owner inbox)
class InquiryService {
  Inquiry _toInquiry(dynamic item) => Inquiry.fromJson(Map<String, dynamic>.from(item));

  Future<PageResult<Inquiry>> getMine({int page = 1, int limit = 10}) async {
    final data = await ApiClient.get('/requests/my', query: {'page': page, 'limit': limit});
    return _toPage(data);
  }

  Future<PageResult<Inquiry>> getOwnerInbox({String? status, int page = 1, int limit = 10}) async {
    final data = await ApiClient.get('/owner/requests', query: {'page': page, 'limit': limit, 'status': status});
    return _toPage(data);
  }

  PageResult<Inquiry> _toPage(dynamic data) {
    return PageResult(
      items: (data['items'] as List).map(_toInquiry).toList(),
      page: data['page'],
      totalPages: data['totalPages'],
      total: data['total'],
    );
  }

  Future<Inquiry> getById(String id) async => _toInquiry(await ApiClient.get('/requests/$id'));

  // Returns the id of the new request (its thread)
  Future<String> create({required String dormId, required String message, required String moveInDate}) async {
    final data = await ApiClient.post('/requests', body: {'dormId': dormId, 'message': message, 'moveInDate': moveInDate});
    return data['_id'].toString();
  }

  Future<void> sendMessage(String id, String text) async {
    await ApiClient.post('/requests/$id/messages', body: {'text': text});
  }

  // The other person's messages in this thread become read
  Future<void> markRead(String id) async {
    await ApiClient.patch('/requests/$id/read');
  }

  // Owner answers: status is 'accepted' or 'rejected'
  Future<void> answer(String id, String status, {String? note}) async {
    await ApiClient.patch('/owner/requests/$id', body: {'status': status, 'note': note});
  }
}
