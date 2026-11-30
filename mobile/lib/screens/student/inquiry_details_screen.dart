import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import '../../core/api/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text.dart';
import '../../core/utils/text_helpers.dart';
import '../../core/widgets/empty_state.dart';
import '../../core/widgets/error_retry.dart';
import '../../core/widgets/loading_skeleton.dart';
import '../../models/inquiry.dart';
import '../../providers/auth_provider.dart';
import '../../services/inquiry_service.dart';
import 'thread/message_bubble.dart';
import 'thread/pinned_listing_card.dart';
import 'widgets/report_sheet.dart';

// M14. One conversation with an owner. No live chat: it loads on open, on pull-to-refresh and after sending.
class InquiryDetailsScreen extends StatefulWidget {
  final String inquiryId;

  const InquiryDetailsScreen({super.key, required this.inquiryId});

  @override
  State<InquiryDetailsScreen> createState() => _InquiryDetailsScreenState();
}

class _InquiryDetailsScreenState extends State<InquiryDetailsScreen> {
  final InquiryService _service = InquiryService();
  final TextEditingController _messageController = TextEditingController();
  final ScrollController _scrollController = ScrollController();
  Inquiry? _inquiry;
  bool _isLoading = true;
  bool _isSending = false;
  String? _errorMessage;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _messageController.dispose();
    _scrollController.dispose();
    super.dispose();
  }

  Future<void> _load({bool showSkeleton = true}) async {
    if (showSkeleton) setState(() => _isLoading = true);
    try {
      final inquiry = await _service.getById(widget.inquiryId);
      if (!mounted) return;
      setState(() {
        _inquiry = inquiry;
        _errorMessage = null;
      });
      _scrollToEnd();
      // Opening the thread means the messages were read. A failure here is not worth an error.
      _service.markRead(widget.inquiryId).catchError((_) {});
    } on ApiException catch (error) {
      if (mounted) setState(() => _errorMessage = error.message);
    }
    if (mounted) setState(() => _isLoading = false);
  }

  void _scrollToEnd() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scrollController.hasClients) _scrollController.jumpTo(_scrollController.position.maxScrollExtent);
    });
  }

  Future<void> _send() async {
    final text = _messageController.text.trim();
    if (text.isEmpty || _isSending) return;
    setState(() => _isSending = true);
    try {
      await _service.sendMessage(widget.inquiryId, text);
      _messageController.clear();
      await _load(showSkeleton: false);
    } on ApiException catch (error) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(error.message)));
    }
    if (mounted) setState(() => _isSending = false);
  }

  // One screen for both roles: the owner talks to the student, the student to the owner
  bool get _isOwner => context.read<AuthProvider>().role == 'owner';

  // The owner accepts or declines the request. Accepting lets the student review the home later.
  Future<void> _answer(String status) async {
    try {
      await _service.answer(widget.inquiryId, status);
      await _load(showSkeleton: false);
    } on ApiException catch (error) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(error.message)));
    }
  }

  void _report(Inquiry inquiry) {
    if (_isOwner) {
      showReportSheet(
        context: context,
        listingId: inquiry.dorm.id,
        listingTitle: inquiry.dorm.title,
        ownerId: inquiry.studentId,
        ownerName: inquiry.studentName,
        startWithUser: true,
        userOnly: true,
      );
      return;
    }
    showReportSheet(
      context: context,
      listingId: inquiry.dorm.id,
      listingTitle: inquiry.dorm.title,
      ownerId: inquiry.dorm.ownerId,
      ownerName: inquiry.dorm.ownerName,
      startWithUser: true,
    );
  }

  @override
  Widget build(BuildContext context) {
    final inquiry = _inquiry;
    return Scaffold(
      body: SafeArea(
        child: Column(
          children: [
            _buildHeader(inquiry),
            if (inquiry != null)
              PinnedListingCard(
                listing: inquiry.dorm,
                onView: () => context.push(_isOwner ? '/owner/listing/${inquiry.dorm.id}/preview' : '/listing/${inquiry.dorm.id}'),
              ),
            if (inquiry != null && _isOwner && inquiry.status == 'pending') _buildAnswerBar(),
            Expanded(child: _buildBody(inquiry)),
            if (inquiry != null) _buildInputBar(inquiry),
          ],
        ),
      ),
    );
  }

  Widget _buildAnswerBar() {
    return Padding(
      padding: const EdgeInsets.fromLTRB(20, 0, 20, 8),
      child: Row(
        children: [
          Expanded(child: OutlinedButton(onPressed: () => _answer('rejected'), child: const Text('Decline'))),
          const SizedBox(width: 12),
          Expanded(child: ElevatedButton(onPressed: () => _answer('accepted'), child: const Text('Accept request'))),
        ],
      ),
    );
  }

  Widget _buildHeader(Inquiry? inquiry) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(8, 8, 8, 8),
      child: Row(
        children: [
          IconButton(onPressed: () => context.pop(), icon: const Icon(Icons.arrow_back), tooltip: 'Back'),
          CircleAvatar(
            radius: 20,
            backgroundColor: AppColors.ink,
            child: Text(initialsOf((_isOwner ? inquiry?.studentName : inquiry?.dorm.ownerName) ?? ''), style: AppText.caption.copyWith(color: AppColors.white)),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text((_isOwner ? inquiry?.studentName : inquiry?.dorm.ownerName) ?? '', style: AppText.body.copyWith(fontWeight: FontWeight.w600), maxLines: 1, overflow: TextOverflow.ellipsis),
                if (_isOwner && inquiry != null) Text(['Student', if (inquiry.studentUniversity.isNotEmpty) inquiry.studentUniversity].join(' · '), style: AppText.caption),
                if (!_isOwner && inquiry?.dorm.ownerVerified == true) Text('Verified owner', style: AppText.caption.copyWith(color: AppColors.greenText)),
              ],
            ),
          ),
          if (inquiry != null) IconButton(onPressed: () => _report(inquiry), icon: const Icon(Icons.flag_outlined), tooltip: 'Report'),
        ],
      ),
    );
  }

  Widget _buildBody(Inquiry? inquiry) {
    if (_isLoading) {
      return ListView(padding: const EdgeInsets.all(20), children: const [
        LoadingSkeleton(height: 64, radius: 14),
        SizedBox(height: 16),
        LoadingSkeleton(height: 48, radius: 18),
        SizedBox(height: 12),
        LoadingSkeleton(height: 48, radius: 18),
      ]);
    }
    if (inquiry == null) return ErrorRetry(message: _errorMessage ?? 'Could not load this conversation.', onRetry: _load);
    if (inquiry.messages.isEmpty) {
      return const EmptyState(icon: Icons.chat_bubble_outline, title: 'No messages yet', text: 'Write the first message below.');
    }

    final myId = context.read<AuthProvider>().user?.id;
    final messages = inquiry.messages;
    return RefreshIndicator(
      color: AppColors.ink,
      onRefresh: () => _load(showSkeleton: false),
      child: ListView.builder(
        controller: _scrollController,
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 12),
        itemCount: messages.length,
        itemBuilder: (context, index) {
          final message = messages[index];
          final isNewDay = index == 0 || !isSameDay(messages[index - 1].createdAt, message.createdAt);
          return Column(
            children: [
              if (isNewDay)
                Padding(padding: const EdgeInsets.symmetric(vertical: 12), child: Text(dayLabel(message.createdAt), style: AppText.label)),
              Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: MessageBubble(message: message, isMine: message.senderId == myId),
              ),
            ],
          );
        },
      ),
    );
  }

  Widget _buildInputBar(Inquiry inquiry) {
    final isClosed = inquiry.status == 'rejected' || inquiry.status == 'cancelled';
    return Container(
      padding: const EdgeInsets.fromLTRB(16, 10, 16, 10),
      decoration: const BoxDecoration(color: AppColors.white, border: Border(top: BorderSide(color: AppColors.line))),
      child: isClosed
          ? Text('This request is ${inquiry.status}, so you cannot send more messages.', style: AppText.caption, textAlign: TextAlign.center)
          : Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _messageController,
                    minLines: 1,
                    maxLines: 4,
                    maxLength: 2000,
                    textCapitalization: TextCapitalization.sentences,
                    style: AppText.body,
                    decoration: InputDecoration(
                      hintText: 'Write a message…',
                      counterText: '',
                      filled: true,
                      fillColor: AppColors.paper,
                      contentPadding: const EdgeInsets.symmetric(horizontal: 18, vertical: 12),
                      border: OutlineInputBorder(borderRadius: BorderRadius.circular(999), borderSide: BorderSide.none),
                    ),
                  ),
                ),
                const SizedBox(width: 10),
                SizedBox(
                  width: 46,
                  height: 46,
                  child: IconButton.filled(
                    onPressed: _isSending ? null : _send,
                    style: IconButton.styleFrom(backgroundColor: AppColors.ink, foregroundColor: AppColors.white),
                    icon: _isSending
                        ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2, color: AppColors.white))
                        : const Icon(Icons.arrow_upward),
                    tooltip: 'Send',
                  ),
                ),
              ],
            ),
    );
  }
}
