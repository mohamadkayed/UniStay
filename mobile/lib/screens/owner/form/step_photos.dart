import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import '../../../core/api/api_client.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/widgets/alert_box.dart';
import '../../../models/listing.dart';
import '../../../services/owner_service.dart';
import 'draft_checks.dart';
import 'step_title.dart';

// Step 5: pick photos from the phone. Each pick is uploaded at once (with a progress bar).
class StepPhotos extends StatefulWidget {
  final String listingId;
  final List<String> photoUrls;
  final String? proofName;
  final Map<String, String> errors;
  final ValueChanged<List<String>> onPhotosChanged;
  final ValueChanged<String?> onProofChanged;

  const StepPhotos({
    super.key,
    required this.listingId,
    required this.photoUrls,
    required this.proofName,
    required this.errors,
    required this.onPhotosChanged,
    required this.onProofChanged,
  });

  @override
  State<StepPhotos> createState() => _StepPhotosState();
}

class _StepPhotosState extends State<StepPhotos> {
  static const _maxPhotos = 8;
  static const _maxBytes = 5 * 1024 * 1024;

  final OwnerService _service = OwnerService();
  final ImagePicker _picker = ImagePicker();
  double? _progress; // 0 to 1 while uploading, null otherwise
  String? _message;
  bool _isSendingProof = false;

  Future<void> _pick() async {
    final room = _maxPhotos - widget.photoUrls.length;
    final picked = await _picker.pickMultiImage(limit: room < 2 ? 2 : room);
    if (picked.isEmpty) return;

    final chosen = picked.take(room).toList();
    for (final photo in chosen) {
      if (await photo.length() > _maxBytes) {
        setState(() => _message = '"${photo.name}" is bigger than 5 MB. Choose smaller photos.');
        return;
      }
    }
    setState(() {
      _progress = 0;
      _message = picked.length > room ? 'Only $_maxPhotos photos fit. The extra ones were skipped.' : null;
    });
    try {
      final listing = await _service.uploadPhotos(widget.listingId, chosen, onProgress: (value) {
        if (mounted) setState(() => _progress = value);
      });
      widget.onPhotosChanged(listing.photoUrls);
    } on ApiException catch (error) {
      if (mounted) setState(() => _message = error.message);
    }
    if (mounted) setState(() => _progress = null);
  }

  // The deed or lease. The server only accepts PDF, JPG or PNG; here the owner can send a photo of it.
  Future<void> _pickProof() async {
    final picked = await _picker.pickImage(source: ImageSource.gallery);
    if (picked == null) return;
    if (picked.name.toLowerCase().endsWith('.webp')) {
      setState(() => _message = 'Choose a JPG or PNG photo of the document.');
      return;
    }
    if (await picked.length() > _maxBytes) {
      setState(() => _message = 'The document must be 5 MB or less.');
      return;
    }
    setState(() {
      _isSendingProof = true;
      _message = null;
    });
    try {
      final listing = await _service.uploadProof(widget.listingId, picked);
      widget.onProofChanged(listing.proofName);
    } on ApiException catch (error) {
      if (mounted) setState(() => _message = error.message);
    }
    if (mounted) setState(() => _isSendingProof = false);
  }

  Future<void> _remove(String url) async {
    try {
      final listing = await _service.removePhoto(widget.listingId, Listing.fileNameOf(url));
      widget.onPhotosChanged(listing.photoUrls);
    } on ApiException catch (error) {
      if (mounted) setState(() => _message = error.message);
    }
  }

  @override
  Widget build(BuildContext context) {
    final photos = widget.photoUrls;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const StepTitle('Photos', 'Add at least ${DraftChecks.minPhotos} clear photos. The first one is the cover.'),
        GridView.count(
          crossAxisCount: 3,
          mainAxisSpacing: 8,
          crossAxisSpacing: 8,
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          children: [
            for (final url in photos) _photoTile(url),
            if (photos.length < _maxPhotos && _progress == null) _addTile(),
          ],
        ),
        if (_progress != null) ...[
          const SizedBox(height: 16),
          LinearProgressIndicator(value: _progress, color: AppColors.ink, backgroundColor: AppColors.soft, minHeight: 6),
          const SizedBox(height: 6),
          Text('Uploading ${(_progress! * 100).round()}%', style: AppText.caption),
        ],
        const SizedBox(height: 12),
        Text('${photos.length} of $_maxPhotos photos · JPG, PNG or WEBP · 5 MB each', style: AppText.caption),
        FieldError(widget.errors['photos']),
        const SizedBox(height: 24),
        Text('Proof of ownership', style: AppText.heading),
        const SizedBox(height: 4),
        Text('A photo of the deed or lease. Only the UniStay admin can see it.', style: AppText.caption),
        const SizedBox(height: 12),
        OutlinedButton.icon(
          onPressed: _isSendingProof ? null : _pickProof,
          icon: _isSendingProof
              ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2, color: AppColors.ink))
              : Icon(widget.proofName == null ? Icons.upload_file : Icons.check_circle, size: 20, color: widget.proofName == null ? AppColors.ink : AppColors.greenText),
          label: Text(widget.proofName ?? 'Upload a document photo'),
          style: OutlinedButton.styleFrom(minimumSize: const Size.fromHeight(50), alignment: Alignment.centerLeft, foregroundColor: AppColors.ink),
        ),
        FieldError(widget.errors['proof']),
        if (_message != null) ...[const SizedBox(height: 12), AlertBox(message: _message!)],
      ],
    );
  }

  Widget _photoTile(String url) {
    return Stack(
      fit: StackFit.expand,
      children: [
        ClipRRect(
          borderRadius: BorderRadius.circular(12),
          child: CachedNetworkImage(imageUrl: url, fit: BoxFit.cover, errorWidget: (context, url, error) => Container(color: AppColors.soft)),
        ),
        Positioned(
          top: 2,
          right: 2,
          child: InkWell(
            onTap: () => _remove(url),
            customBorder: const CircleBorder(),
            child: Container(
              width: 32,
              height: 32,
              decoration: const BoxDecoration(color: AppColors.ink, shape: BoxShape.circle),
              child: const Icon(Icons.close, size: 16, color: AppColors.white),
            ),
          ),
        ),
      ],
    );
  }

  Widget _addTile() {
    return InkWell(
      onTap: _pick,
      borderRadius: BorderRadius.circular(12),
      child: Container(
        decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(12), border: Border.all(color: AppColors.line)),
        child: const Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [Icon(Icons.add_photo_alternate_outlined, color: AppColors.ink), SizedBox(height: 4), Text('Add photos')],
        ),
      ),
    );
  }
}
