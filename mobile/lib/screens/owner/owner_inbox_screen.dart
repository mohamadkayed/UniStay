import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/api/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text.dart';
import '../../core/widgets/empty_state.dart';
import '../../core/widgets/error_retry.dart';
import '../../core/widgets/skeleton_cards.dart';
import '../../core/widgets/section_label.dart';
import '../../core/widgets/segmented_tabs.dart';
import '../../models/inquiry.dart';
import '../../services/inquiry_service.dart';
import 'widgets/owner_inquiry_card.dart';

// M23. The students' inquiries about the owner's homes. "Waiting" is shown first.
class OwnerInboxScreen extends StatefulWidget {
  const OwnerInboxScreen({super.key});

  @override
  State<OwnerInboxScreen> createState() => _OwnerInboxScreenState();
}

class _OwnerInboxScreenState extends State<OwnerInboxScreen> {
  final InquiryService _service = InquiryService();
  List<Inquiry> _inquiries = [];
  bool _isLoading = true;
  String? _errorMessage;
  int _tabIndex = 1; // 0 all, 1 waiting, 2 answered

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load({bool showSkeleton = true}) async {
    if (showSkeleton) setState(() => _isLoading = true);
    try {
      // 50 is the most the server gives at once
      final result = await _service.getOwnerInbox(limit: 50);
      if (!mounted) return;
      setState(() {
        _inquiries = result.items;
        _errorMessage = null;
      });
    } on ApiException catch (error) {
      if (mounted) setState(() => _errorMessage = error.message);
    }
    if (mounted) setState(() => _isLoading = false);
  }

  Future<void> _openThread(Inquiry inquiry) async {
    await context.push('/inquiry/${inquiry.id}');
    if (mounted) _load(showSkeleton: false);
  }

  List<Inquiry> get _visible {
    if (_tabIndex == 1) return _inquiries.where((inquiry) => !inquiry.isAnswered).toList();
    if (_tabIndex == 2) return _inquiries.where((inquiry) => inquiry.isAnswered).toList();
    return _inquiries;
  }

  @override
  Widget build(BuildContext context) {
    final answered = _inquiries.where((inquiry) => inquiry.isAnswered).length;
    return Scaffold(
      body: SafeArea(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 12, 20, 12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const SectionLabel('Property owner'),
                  const SizedBox(height: 4),
                  Text('Inquiries', style: AppText.title),
                  const SizedBox(height: 16),
                  SegmentedTabs(
                    tabs: ['All ${_inquiries.length}', 'Waiting ${_inquiries.length - answered}', 'Answered $answered'],
                    selectedIndex: _tabIndex,
                    onChanged: (index) => setState(() => _tabIndex = index),
                  ),
                ],
              ),
            ),
            Expanded(child: _buildBody()),
          ],
        ),
      ),
    );
  }

  Widget _buildBody() {
    if (_isLoading) {
      return const SkeletonList(count: 4, isRound: true);
    }
    if (_errorMessage != null) return ErrorRetry(message: _errorMessage!, onRetry: _load);

    final visible = _visible;
    if (visible.isEmpty) {
      return EmptyState(
        icon: Icons.chat_bubble_outline,
        title: _inquiries.isEmpty ? 'No inquiries yet' : 'Nothing here',
        text: _inquiries.isEmpty ? 'When a student asks about one of your homes, it shows up here.' : 'No inquiries in this tab.',
        buttonText: _inquiries.isEmpty ? 'View my listings' : 'Show all',
        onButtonPressed: () => _inquiries.isEmpty ? context.go('/owner/listings') : setState(() => _tabIndex = 0),
      );
    }
    return RefreshIndicator(
      color: AppColors.ink,
      onRefresh: () => _load(showSkeleton: false),
      child: ListView.separated(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(20, 0, 20, 24),
        itemCount: visible.length,
        separatorBuilder: (context, index) => const SizedBox(height: 12),
        itemBuilder: (context, index) => OwnerInquiryCard(inquiry: visible[index], onTap: () => _openThread(visible[index])),
      ),
    );
  }
}
