import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import '../../core/api/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text.dart';
import '../../core/utils/text_helpers.dart';
import '../../core/widgets/app_chip.dart';
import '../../core/widgets/empty_state.dart';
import '../../core/widgets/error_retry.dart';
import '../../core/widgets/skeleton_cards.dart';
import '../../models/notification_item.dart';
import '../../providers/auth_provider.dart';
import '../../services/notification_service.dart';
import 'widgets/notification_card.dart';

// M15. The list of notifications, grouped by day, with filters.
class NotificationsScreen extends StatefulWidget {
  const NotificationsScreen({super.key});

  @override
  State<NotificationsScreen> createState() => _NotificationsScreenState();
}

class _NotificationsScreenState extends State<NotificationsScreen> {
  static const _filters = ['all', 'unread', 'messages', 'listings', 'reports'];
  static const _filterNames = {'all': 'All', 'unread': 'Unread', 'messages': 'Messages', 'listings': 'Listings', 'reports': 'Reports'};

  final NotificationService _service = NotificationService();
  List<NotificationItem> _items = [];
  bool _isLoading = true;
  String? _errorMessage;
  String _filter = 'all';

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load({bool showSkeleton = true}) async {
    if (showSkeleton) setState(() => _isLoading = true);
    try {
      final result = await _service.getAll(limit: 50);
      if (!mounted) return;
      setState(() {
        _items = result.items;
        _errorMessage = null;
      });
    } on ApiException catch (error) {
      if (mounted) setState(() => _errorMessage = error.message);
    }
    if (mounted) setState(() => _isLoading = false);
  }

  int get _unreadCount => _items.where((item) => !item.isRead).length;

  List<NotificationItem> get _visible {
    return _items.where((item) {
      if (_filter == 'unread') return !item.isRead;
      if (_filter == 'all') return true;
      return item.group == _filter;
    }).toList();
  }

  // Shows it as read at once; if the server refuses, it goes back to unread
  Future<void> _markRead(NotificationItem item) async {
    if (item.isRead) return;
    final index = _items.indexOf(item);
    setState(() => _items[index] = item.copyAsRead());
    try {
      await _service.markAsRead(item.id);
    } on ApiException catch (error) {
      if (!mounted) return;
      setState(() => _items[index] = item);
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(error.message)));
    }
  }

  Future<void> _markAllRead() async {
    try {
      await _service.markAllAsRead();
      if (mounted) setState(() => _items = _items.map((item) => item.copyAsRead()).toList());
    } on ApiException catch (error) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(error.message)));
    }
  }

  // The small button of a card: (text, where it goes), or null when there is nothing to open
  (String, String)? _actionOf(NotificationItem item) {
    final inquiryId = item.inquiryId;
    // The website uses this title when the owner accepts, and then the student may review
    if (item.type == 'inquiry_reply' && item.title.contains('accepted') && item.listingId != null) {
      return ('Write review', '/review/${item.listingId}');
    }
    if (inquiryId != null) return ('Reply', '/inquiry/$inquiryId');
    if (item.listingId != null && ['dorm_available', 'price_drop', 'review_reply', 'inquiry_reply'].contains(item.type)) {
      return ('View home', '/listing/${item.listingId}');
    }
    return null;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Notifications'),
        actions: [
          TextButton.icon(
            onPressed: _unreadCount == 0 ? null : _markAllRead,
            icon: const Icon(Icons.done_all, size: 18),
            label: const Text('Mark all read'),
          ),
        ],
      ),
      body: _buildBody(),
    );
  }

  Widget _buildBody() {
    if (_isLoading) {
      return const SkeletonList(count: 4, padding: EdgeInsets.all(20));
    }
    if (_errorMessage != null) return ErrorRetry(message: _errorMessage!, onRetry: _load);
    if (_items.isEmpty) {
      return EmptyState(
        icon: Icons.notifications_none,
        title: 'No notifications yet',
        text: 'Replies, price drops and updates will show up here.',
        buttonText: 'Back to home',
        onButtonPressed: () => context.go(context.read<AuthProvider>().role == 'owner' ? '/owner/dashboard' : '/student/home'),
      );
    }

    final visible = _visible;
    return Column(
      children: [
        SizedBox(
          height: 52,
          child: ListView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 4),
            children: [
              for (final filter in _filters) ...[
                AppChip(
                  text: filter == 'all'
                      ? 'All ${_items.length}'
                      : filter == 'unread'
                          ? 'Unread $_unreadCount'
                          : _filterNames[filter]!,
                  isSelected: _filter == filter,
                  onTap: () => setState(() => _filter = filter),
                ),
                const SizedBox(width: 8),
              ],
            ],
          ),
        ),
        Expanded(
          child: RefreshIndicator(
            color: AppColors.ink,
            onRefresh: () => _load(showSkeleton: false),
            child: visible.isEmpty
                ? ListView(physics: const AlwaysScrollableScrollPhysics(), children: [
                    Padding(padding: const EdgeInsets.all(40), child: Center(child: Text('Nothing in this filter.', style: AppText.body.copyWith(color: AppColors.muted)))),
                  ])
                : _buildGroups(visible),
          ),
        ),
      ],
    );
  }

  Widget _buildGroups(List<NotificationItem> visible) {
    String groupOf(NotificationItem item) {
      final days = daysAgo(item.createdAt);
      if (days <= 0) return 'TODAY';
      return days < 7 ? 'EARLIER THIS WEEK' : 'EARLIER';
    }

    return ListView.builder(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.fromLTRB(20, 8, 20, 24),
      itemCount: visible.length,
      itemBuilder: (context, index) {
        final item = visible[index];
        final isFirstOfGroup = index == 0 || groupOf(visible[index - 1]) != groupOf(item);
        final action = _actionOf(item);
        return Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (isFirstOfGroup) Padding(padding: const EdgeInsets.only(top: 12, bottom: 8), child: Text(groupOf(item), style: AppText.label)),
            Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: NotificationCard(
                item: item,
                onTap: () => _markRead(item),
                actionText: action?.$1,
                onAction: action == null
                    ? null
                    : () {
                        _markRead(item);
                        context.push(action.$2);
                      },
              ),
            ),
          ],
        );
      },
    );
  }
}
