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
import 'widgets/inquiry_card.dart';

// M13. The student's conversations with owners.
class InquiriesScreen extends StatefulWidget {
  const InquiriesScreen({super.key});

  @override
  State<InquiriesScreen> createState() => _InquiriesScreenState();
}

class _InquiriesScreenState extends State<InquiriesScreen> {
  final InquiryService _service = InquiryService();
  List<Inquiry> _inquiries = [];
  bool _isLoading = true;
  String? _errorMessage;
  int _tabIndex = 0; // 0 all, 1 answered, 2 waiting

  @override
  void initState() {
    super.initState();
    _load();
  }

  // showSkeleton is false when coming back from a thread, so the list does not flash
  Future<void> _load({bool showSkeleton = true}) async {
    if (showSkeleton) setState(() => _isLoading = true);
    try {
      // 50 is the most the server gives at once. A student has one inquiry per dorm.
      final result = await _service.getMine(limit: 50);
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
    if (_tabIndex == 1) return _inquiries.where((inquiry) => inquiry.isAnswered).toList();
    if (_tabIndex == 2) return _inquiries.where((inquiry) => !inquiry.isAnswered).toList();
    return _inquiries;
  }

  @override
  Widget build(BuildContext context) {
    final answeredCount = _inquiries.where((inquiry) => inquiry.isAnswered).length;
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
                  const SectionLabel('Messages'),
                  const SizedBox(height: 4),
                  Text('Inquiries', style: AppText.title),
                  const SizedBox(height: 16),
                  SegmentedTabs(
                    tabs: [
                      'All ${_inquiries.length}',
                      'Answered $answeredCount',
                      'Waiting ${_inquiries.length - answeredCount}',
                    ],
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
        text: _inquiries.isEmpty
            ? 'Open a home and tap "Send inquiry" to ask the owner a question.'
            : 'No inquiries in this tab.',
        buttonText: _inquiries.isEmpty ? 'Find a home' : 'Show all',
        onButtonPressed: () => _inquiries.isEmpty ? context.go('/student/search') : setState(() => _tabIndex = 0),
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
        itemBuilder: (context, index) => InquiryCard(inquiry: visible[index], onTap: () => _openThread(visible[index])),
      ),
    );
  }
}
