import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/utils/text_helpers.dart';
import '../../../core/widgets/app_text_field.dart';
import '../../../core/widgets/star_rating.dart';
import '../../../models/review.dart';

// One review with its reply, or a box to write the reply.
// onReply returns an error text, or null when the reply was saved.
class OwnerReviewCard extends StatefulWidget {
  final Review review;
  final Future<String?> Function(String text) onReply;

  const OwnerReviewCard({super.key, required this.review, required this.onReply});

  @override
  State<OwnerReviewCard> createState() => _OwnerReviewCardState();
}

class _OwnerReviewCardState extends State<OwnerReviewCard> {
  final TextEditingController _replyController = TextEditingController();
  String? _errorText;
  bool _isSending = false;

  @override
  void dispose() {
    _replyController.dispose();
    super.dispose();
  }

  Future<void> _post() async {
    final text = _replyController.text.trim();
    if (text.length < 10) {
      setState(() => _errorText = 'Write at least 10 characters');
      return;
    }
    setState(() {
      _errorText = null;
      _isSending = true;
    });
    final error = await widget.onReply(text);
    if (!mounted) return;
    setState(() {
      _errorText = error;
      _isSending = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    final review = widget.review;
    final reply = review.ownerReply;
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: AppColors.line)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              CircleAvatar(radius: 20, backgroundColor: AppColors.soft, child: Text(initialsOf(review.studentName), style: AppText.caption.copyWith(color: AppColors.ink))),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(review.studentName, style: AppText.body.copyWith(fontWeight: FontWeight.w600)),
                    Text('${review.listingTitle} · ${agoText(review.createdAt)}', style: AppText.small, maxLines: 1, overflow: TextOverflow.ellipsis),
                  ],
                ),
              ),
              StarRating(value: review.overall, size: 14),
            ],
          ),
          const SizedBox(height: 10),
          Text('"${review.comment}"', style: AppText.body),
          const SizedBox(height: 12),
          if (reply != null && reply.isNotEmpty)
            Container(
              width: double.infinity,
              padding: const EdgeInsets.fromLTRB(12, 10, 12, 10),
              decoration: const BoxDecoration(color: AppColors.soft, border: Border(left: BorderSide(color: AppColors.ink, width: 2))),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Your reply', style: AppText.body.copyWith(fontWeight: FontWeight.w600)),
                  const SizedBox(height: 2),
                  Text(reply, style: AppText.body),
                ],
              ),
            )
          else ...[
            AppTextField(label: 'Your reply', controller: _replyController, hint: 'Thank the student or answer their concerns', maxLines: 3, errorText: _errorText),
            const SizedBox(height: 10),
            Align(
              alignment: Alignment.centerRight,
              child: ElevatedButton(
                onPressed: _isSending ? null : _post,
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.ink,
                  foregroundColor: AppColors.white,
                  minimumSize: const Size(44, 44),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                ),
                child: _isSending
                    ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2, color: AppColors.white))
                    : const Text('Post reply'),
              ),
            ),
          ],
        ],
      ),
    );
  }
}
