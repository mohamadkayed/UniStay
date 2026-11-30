import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/utils/text_helpers.dart';
import '../../../core/widgets/listing_card.dart';
import '../../../core/widgets/status_pill.dart';
import '../../../models/listing.dart';

// One of the owner's listings: photo, status, a note, the buttons and the availability switch
class OwnerListingCard extends StatelessWidget {
  final Listing listing;
  final VoidCallback onMainAction;
  final VoidCallback onEdit;
  final VoidCallback onDelete;
  final ValueChanged<bool> onAvailabilityChanged;

  const OwnerListingCard({
    super.key,
    required this.listing,
    required this.onMainAction,
    required this.onEdit,
    required this.onDelete,
    required this.onAvailabilityChanged,
  });

  String get _status => listing.ownerStatus;
  bool get _isLiveOrHidden => _status == 'approved' || _status == 'hidden';
  bool get _canDelete => _status == 'draft' || _status == 'rejected';

  StatusPill get _pill {
    switch (_status) {
      case 'approved':
        return const StatusPill(text: 'Approved', tone: PillTone.green);
      case 'pending':
        return const StatusPill(text: 'Pending review', tone: PillTone.amber);
      case 'rejected':
        return const StatusPill(text: 'Rejected', tone: PillTone.red);
      case 'hidden':
        return const StatusPill(text: 'Hidden', tone: PillTone.amber);
      default:
        return const StatusPill(text: 'Draft');
    }
  }

  String get _mainActionText {
    switch (_status) {
      case 'approved':
        return 'Update availability';
      case 'pending':
        return 'Preview';
      case 'rejected':
        return 'Fix & resubmit';
      case 'hidden':
        return 'Confirm availability';
      default:
        return 'Continue draft';
    }
  }

  // The small line under the title: when it was confirmed / submitted, or why it was rejected
  Widget _note() {
    if (_status == 'rejected') {
      final feedback = listing.adminFeedback;
      return Text(
        feedback == null ? 'ADMIN FEEDBACK: no message was left.' : 'ADMIN FEEDBACK: $feedback',
        style: AppText.caption.copyWith(color: AppColors.redText),
      );
    }
    String text;
    if (_isLiveOrHidden) {
      final confirmed = listing.lastConfirmedAt == null ? 'Never confirmed' : 'Confirmed ${agoText(listing.lastConfirmedAt!)}';
      text = '$confirmed · ${listing.viewsCount} views';
    } else if (_status == 'pending') {
      final submitted = listing.submittedAt == null ? 'Submitted' : 'Submitted ${DateFormat('MMM d').format(listing.submittedAt!.toLocal())}';
      text = '$submitted · usually reviewed within 24 h';
    } else {
      text = 'Not submitted yet';
    }
    return Text(text, style: AppText.caption);
  }

  @override
  Widget build(BuildContext context) {
    final cover = listing.coverUrl;
    final roomType = listing.roomType.isEmpty ? '' : '${listing.roomType[0].toUpperCase()}${listing.roomType.substring(1)}';
    final details = [listing.city, roomType, '${formatMoney(listing.rent)}/mo'].where((part) => part.isNotEmpty).join(' · ');

    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: AppColors.line)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              ClipRRect(
                borderRadius: BorderRadius.circular(12),
                child: SizedBox(
                  width: 72,
                  height: 72,
                  child: cover == null
                      ? Container(color: AppColors.soft, child: const Icon(Icons.apartment, color: AppColors.inactive))
                      : CachedNetworkImage(imageUrl: cover, fit: BoxFit.cover, errorWidget: (context, url, error) => Container(color: AppColors.soft)),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(listing.title, style: AppText.body.copyWith(fontWeight: FontWeight.w600), maxLines: 1, overflow: TextOverflow.ellipsis),
                    Text(details, style: AppText.caption, maxLines: 1, overflow: TextOverflow.ellipsis),
                    const SizedBox(height: 6),
                    Wrap(
                      spacing: 8,
                      crossAxisAlignment: WrapCrossAlignment.center,
                      children: [
                        _pill,
                        if (_isLiveOrHidden) _availabilityLabel(),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          _note(),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: SizedBox(
                  height: 44,
                  child: ElevatedButton(
                    onPressed: onMainAction,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.ink,
                      foregroundColor: AppColors.white,
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                    ),
                    child: Text(_mainActionText),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              _circleButton(Icons.edit_outlined, 'Edit', onEdit),
              if (_canDelete) ...[const SizedBox(width: 8), _circleButton(Icons.delete_outline, 'Delete', onDelete, color: AppColors.redText)],
            ],
          ),
          if (_isLiveOrHidden) ...[
            const Divider(height: 24, color: AppColors.line),
            Row(
              children: [
                Expanded(child: Text('Available for students', style: AppText.body)),
                Switch(value: listing.isAvailable, activeThumbColor: AppColors.ink, onChanged: onAvailabilityChanged),
              ],
            ),
          ],
        ],
      ),
    );
  }

  Widget _availabilityLabel() {
    final color = listing.isAvailable ? AppColors.greenText : AppColors.redText;
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(width: 8, height: 8, decoration: BoxDecoration(color: color, shape: BoxShape.circle)),
        const SizedBox(width: 4),
        Text(listing.isAvailable ? 'Available' : 'Full', style: AppText.small),
      ],
    );
  }

  Widget _circleButton(IconData icon, String tooltip, VoidCallback onTap, {Color color = AppColors.ink}) {
    return Tooltip(
      message: tooltip,
      child: InkWell(
        onTap: onTap,
        customBorder: const CircleBorder(),
        child: Container(
          width: 40,
          height: 40,
          decoration: BoxDecoration(shape: BoxShape.circle, border: Border.all(color: AppColors.line)),
          child: Icon(icon, size: 20, color: color),
        ),
      ),
    );
  }
}
