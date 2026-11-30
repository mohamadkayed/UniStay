import 'package:flutter/material.dart';
import '../../../core/api/api_client.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/widgets/alert_box.dart';
import '../../../core/widgets/app_text_field.dart';
import '../../../core/widgets/primary_button.dart';
import '../../../core/widgets/segmented_tabs.dart';
import '../../../core/widgets/sheet_handle.dart';
import '../../../services/report_service.dart';
import 'report_reasons.dart';

// M17. Opens the report sheet. Pass the listing (always) and the owner (when known).
// startWithUser = true selects "A user" first (used by the flag in the thread).
Future<void> showReportSheet({
  required BuildContext context,
  required String listingId,
  required String listingTitle,
  String? ownerId,
  String? ownerName,
  bool startWithUser = false,
  bool userOnly = false, // the owner can only report the student, not a listing
}) async {
  final wasSent = await showModalBottomSheet<bool>(
    context: context,
    isScrollControlled: true,
    builder: (context) => _ReportSheet(
      listingId: listingId,
      listingTitle: listingTitle,
      ownerId: ownerId,
      ownerName: ownerName,
      startWithUser: startWithUser,
      userOnly: userOnly,
    ),
  );
  if (wasSent == true && context.mounted) {
    ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Report sent. Our team will review it.')));
  }
}

class _ReportSheet extends StatefulWidget {
  final String listingId;
  final String listingTitle;
  final String? ownerId;
  final String? ownerName;
  final bool startWithUser;
  final bool userOnly;

  const _ReportSheet({required this.listingId, required this.listingTitle, this.ownerId, this.ownerName, required this.startWithUser, required this.userOnly});

  @override
  State<_ReportSheet> createState() => _ReportSheetState();
}

class _ReportSheetState extends State<_ReportSheet> {
  final ReportService _service = ReportService();
  final TextEditingController _detailsController = TextEditingController();
  late int _tabIndex = (widget.startWithUser || widget.userOnly) && _canReportUser ? 1 : 0; // 0 listing, 1 user
  String? _reasonKey;
  String? _reasonError;
  String? _detailsError;
  String? _errorMessage;
  bool _isSending = false;

  bool get _canReportUser => widget.ownerId != null && widget.ownerId!.isNotEmpty;
  List<ReportReason> get _reasons => _tabIndex == 0 ? ReportReasons.forListing : ReportReasons.forUser;

  @override
  void dispose() {
    _detailsController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final reason = _reasons.where((item) => item.key == _reasonKey).firstOrNull;
    final details = _detailsController.text.trim();
    setState(() {
      _errorMessage = null;
      _reasonError = reason == null ? 'Choose a reason' : null;
      _detailsError = reason?.key == 'other' && details.isEmpty ? 'Tell us what is wrong' : null;
    });
    if (reason == null || _detailsError != null) return;

    setState(() => _isSending = true);
    try {
      await _service.send(
        targetType: _tabIndex == 0 ? 'dorm' : 'user',
        targetId: _tabIndex == 0 ? widget.listingId : widget.ownerId!,
        reason: reason.serverReason,
        details: reason.key == 'photos' ? "Photos don't match. $details".trim() : details,
      );
      if (mounted) Navigator.of(context).pop(true);
    } on ApiException catch (error) {
      if (mounted) setState(() => _errorMessage = error.message);
    }
    if (mounted) setState(() => _isSending = false);
  }

  @override
  Widget build(BuildContext context) {
    final targetName = _tabIndex == 0 ? widget.listingTitle : (widget.ownerName ?? 'The owner');
    return SafeArea(
      child: Padding(
        padding: EdgeInsets.only(bottom: MediaQuery.of(context).viewInsets.bottom),
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Center(child: SheetHandle()),
              Row(
                children: [
                  const Icon(Icons.flag_outlined, size: 16, color: AppColors.redText),
                  const SizedBox(width: 6),
                  Expanded(child: Text('REPORT', style: AppText.label.copyWith(color: AppColors.redText))),
                  IconButton(onPressed: () => Navigator.of(context).pop(), icon: const Icon(Icons.close), tooltip: 'Close'),
                ],
              ),
              Text("What's wrong?", style: AppText.title),
              const SizedBox(height: 16),
              if (_canReportUser && !widget.userOnly)
                SegmentedTabs(
                  tabs: const ['A listing', 'A user'],
                  selectedIndex: _tabIndex,
                  onChanged: (index) => setState(() {
                    _tabIndex = index;
                    _reasonKey = null;
                    _reasonError = null;
                  }),
                ),
              const SizedBox(height: 12),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(color: AppColors.soft, borderRadius: BorderRadius.circular(12)),
                child: Text(targetName, style: AppText.body.copyWith(fontWeight: FontWeight.w600), maxLines: 1, overflow: TextOverflow.ellipsis),
              ),
              const SizedBox(height: 12),
              for (final reason in _reasons) ...[
                _ReasonCard(reason: reason, isSelected: reason.key == _reasonKey, onTap: () => setState(() => _reasonKey = reason.key)),
                const SizedBox(height: 8),
              ],
              if (_reasonError != null) Text(_reasonError!, style: AppText.caption.copyWith(color: AppColors.redText)),
              const SizedBox(height: 8),
              AppTextField(label: 'Details', controller: _detailsController, hint: 'Add anything that helps us check it', maxLines: 3, errorText: _detailsError),
              const SizedBox(height: 16),
              if (_errorMessage != null) ...[AlertBox(message: _errorMessage!), const SizedBox(height: 12)],
              PrimaryButton(text: 'Submit report', isLoading: _isSending, onPressed: _submit),
            ],
          ),
        ),
      ),
    );
  }
}

// A radio-style card. The selected one has a 2px black border.
class _ReasonCard extends StatelessWidget {
  final ReportReason reason;
  final bool isSelected;
  final VoidCallback onTap;

  const _ReasonCard({required this.reason, required this.isSelected, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(14),
      child: Container(
        width: double.infinity,
        padding: EdgeInsets.all(isSelected ? 12 : 13),
        decoration: BoxDecoration(
          color: AppColors.white,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: isSelected ? AppColors.ink : AppColors.line, width: isSelected ? 2 : 1),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(reason.title, style: AppText.body.copyWith(fontWeight: FontWeight.w600)),
            Text(reason.subText, style: AppText.caption),
          ],
        ),
      ),
    );
  }
}
