import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import '../../core/api/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text.dart';
import '../../core/widgets/error_retry.dart';
import '../../core/widgets/icon_circle_button.dart';
import '../../core/widgets/loading_skeleton.dart';
import '../../core/widgets/section_label.dart';
import '../../providers/auth_provider.dart';
import '../../services/notification_service.dart';
import '../../services/owner_service.dart';
import 'widgets/attention_card.dart';
import 'widgets/availability_alert.dart';
import 'widgets/owner_stat_grid.dart';

// M19. The owner's first screen: numbers and what needs attention.
class OwnerDashboardScreen extends StatefulWidget {
  const OwnerDashboardScreen({super.key});

  @override
  State<OwnerDashboardScreen> createState() => _OwnerDashboardScreenState();
}

class _OwnerDashboardScreenState extends State<OwnerDashboardScreen> {
  final OwnerService _service = OwnerService();
  final NotificationService _notificationService = NotificationService();
  Map<String, dynamic>? _stats;
  int _unreadCount = 0;
  bool _isLoading = true;
  String? _errorMessage;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load({bool showSkeleton = true}) async {
    if (showSkeleton) setState(() => _isLoading = true);
    try {
      final stats = await _service.getStats();
      final unread = await _notificationService.getAll(limit: 1);
      if (!mounted) return;
      setState(() {
        _stats = stats;
        _unreadCount = unread.unreadCount;
        _errorMessage = null;
      });
    } on ApiException catch (error) {
      if (mounted) setState(() => _errorMessage = error.message);
    }
    if (mounted) setState(() => _isLoading = false);
  }

  int _number(String key) => ((_stats?[key]) ?? 0).toInt();

  // The sentence under the amber title, about the first listing that needs a check
  String _alertDetail() {
    final list = (_stats?['needsConfirmationListings'] as List?) ?? [];
    if (list.isEmpty) return 'Confirm that your rooms are still free.';
    final first = Map<String, dynamic>.from(list.first as Map);
    final title = first['title'];
    if (first['isHidden'] == true) return '$title is hidden from students until you confirm it.';
    final last = DateTime.tryParse(first['lastConfirmedAt']?.toString() ?? '');
    if (last == null) return '$title was never confirmed.';
    return '$title was last confirmed ${DateTime.now().difference(last).inDays} days ago.';
  }

  List<AttentionItem> _attentionItems() {
    final byStatus = Map<String, dynamic>.from((_stats?['listingsByStatus'] as Map?) ?? {});
    final waiting = _number('newRequests');
    final rejected = (byStatus['rejected'] ?? 0) as int;
    final unreplied = _number('unrepliedReviews');
    return [
      if (waiting > 0)
        AttentionItem(
          icon: Icons.chat_bubble_outline,
          background: AppColors.amberBg,
          foreground: AppColors.amberText,
          title: waiting == 1 ? '1 unanswered inquiry' : '$waiting unanswered inquiries',
          subText: 'Students are waiting for a reply',
          onTap: () => context.go('/owner/inbox'),
        ),
      if (rejected > 0)
        AttentionItem(
          icon: Icons.error_outline,
          background: AppColors.redBg,
          foreground: AppColors.redText,
          title: rejected == 1 ? '1 listing was rejected' : '$rejected listings were rejected',
          subText: 'Read the feedback, fix and resubmit',
          onTap: () => context.go('/owner/listings?filter=rejected'),
        ),
      if (unreplied > 0)
        AttentionItem(
          icon: Icons.star_outline,
          background: AppColors.soft,
          foreground: AppColors.ink,
          title: unreplied == 1 ? '1 review without a reply' : '$unreplied reviews without a reply',
          subText: 'Answer your students',
          onTap: () => context.push('/owner/reviews'),
        ),
    ];
  }

  @override
  Widget build(BuildContext context) {
    final firstName = (context.watch<AuthProvider>().user?.fullName ?? '').split(' ').first;
    return Scaffold(
      body: SafeArea(child: _buildBody(firstName)),
    );
  }

  Widget _buildBody(String firstName) {
    if (_isLoading) {
      return ListView(padding: const EdgeInsets.all(20), children: const [
        LoadingSkeleton(height: 60, radius: 12),
        SizedBox(height: 16),
        LoadingSkeleton(height: 118, radius: 16),
        SizedBox(height: 12),
        LoadingSkeleton(height: 118, radius: 16),
        SizedBox(height: 16),
        LoadingSkeleton(height: 160, radius: 16),
      ]);
    }
    if (_errorMessage != null) return ErrorRetry(message: _errorMessage!, onRetry: _load);

    final byStatus = Map<String, dynamic>.from((_stats?['listingsByStatus'] as Map?) ?? {});
    final needsCount = _number('needsConfirmation');
    return RefreshIndicator(
      color: AppColors.ink,
      onRefresh: () => _load(showSkeleton: false),
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(20, 12, 20, 24),
        children: [
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const SectionLabel('Property owner'),
                    const SizedBox(height: 4),
                    Text('Welcome back, $firstName', style: AppText.titleMedium),
                  ],
                ),
              ),
              IconCircleButton(
                icon: Icons.notifications_none,
                tooltip: 'Notifications',
                showDot: _unreadCount > 0,
                onPressed: () => context.push('/notifications'),
              ),
            ],
          ),
          const SizedBox(height: 16),
          if (needsCount > 0) ...[
            AvailabilityAlert(count: needsCount, detail: _alertDetail(), onConfirm: () => context.go('/owner/listings?filter=needs')),
            const SizedBox(height: 16),
          ],
          OwnerStatGrid(
            views: _number('totalViews'),
            saves: _number('totalSaves'),
            inquiries: _number('totalInquiries'),
            waitingInquiries: _number('newRequests'),
            pendingListings: (byStatus['pending'] ?? 0) as int,
          ),
          const SizedBox(height: 24),
          const SectionLabel('Needs your attention'),
          const SizedBox(height: 8),
          AttentionCard(items: _attentionItems()),
        ],
      ),
    );
  }
}
