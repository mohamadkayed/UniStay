import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';

// The "Verification" card: what is checked about this owner
class VerificationCard extends StatelessWidget {
  final bool hasPhone;
  final String status; // unverified, pending, approved, rejected
  final String note;
  final int listingsWithProof;
  final int listingsTotal;
  final bool isUploading;
  final VoidCallback onUpload;

  const VerificationCard({
    super.key,
    required this.hasPhone,
    required this.status,
    required this.note,
    required this.listingsWithProof,
    required this.listingsTotal,
    required this.isUploading,
    required this.onUpload,
  });

  String get _proofTitle {
    switch (status) {
      case 'approved':
        return 'Proof of ownership approved';
      case 'pending':
        return 'Proof of ownership under review';
      case 'rejected':
        return 'Proof of ownership rejected';
      default:
        return 'Proof of ownership';
    }
  }

  String get _proofSub {
    if (status == 'rejected' && note.isNotEmpty) return note;
    if (status == 'unverified') return 'Upload your deed or lease to get the Verified badge';
    return '$listingsWithProof of $listingsTotal listings have a proof attached';
  }

  @override
  Widget build(BuildContext context) {
    final canUpload = status == 'unverified' || status == 'rejected';
    final isProofDone = status == 'approved';
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: AppColors.line)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Verification', style: AppText.heading),
          const SizedBox(height: 8),
          _row(Icons.check_circle, AppColors.greenText, 'Email verified', null),
          _row(hasPhone ? Icons.check_circle : Icons.info, hasPhone ? AppColors.greenText : AppColors.amberText, hasPhone ? 'Phone number added' : 'Add your phone number', null),
          _row(isProofDone ? Icons.check_circle : (status == 'rejected' ? Icons.cancel : Icons.info), isProofDone ? AppColors.greenText : (status == 'rejected' ? AppColors.redText : AppColors.amberText), _proofTitle, _proofSub,
              trailing: canUpload
                  ? ElevatedButton(
                      onPressed: isUploading ? null : onUpload,
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.ink,
                        foregroundColor: AppColors.white,
                        minimumSize: const Size(44, 44),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(999)),
                      ),
                      child: isUploading ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2, color: AppColors.white)) : const Text('Upload'),
                    )
                  : null),
        ],
      ),
    );
  }

  Widget _row(IconData icon, Color color, String title, String? subText, {Widget? trailing}) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        children: [
          Icon(icon, size: 22, color: color),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: AppText.body),
                if (subText != null) Text(subText, style: AppText.caption),
              ],
            ),
          ),
          if (trailing != null) ...[const SizedBox(width: 8), trailing],
        ],
      ),
    );
  }
}
