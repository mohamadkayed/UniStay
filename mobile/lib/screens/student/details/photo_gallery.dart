import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/widgets/icon_circle_button.dart';

// The photos at the top of a listing: 330px, swipe sideways, buttons on top, "1 / 12" counter.
class PhotoGallery extends StatefulWidget {
  final List<String> photoUrls;
  final bool isSaved;
  final VoidCallback onBack;
  final VoidCallback onShare;
  final VoidCallback onHeart;

  const PhotoGallery({
    super.key,
    required this.photoUrls,
    required this.isSaved,
    required this.onBack,
    required this.onShare,
    required this.onHeart,
  });

  @override
  State<PhotoGallery> createState() => _PhotoGalleryState();
}

class _PhotoGalleryState extends State<PhotoGallery> {
  int _current = 0;

  void _openFullScreen() {
    if (widget.photoUrls.isEmpty) return;
    Navigator.of(context).push(MaterialPageRoute<void>(
      builder: (context) => FullScreenGallery(photoUrls: widget.photoUrls, startIndex: _current),
    ));
  }

  @override
  Widget build(BuildContext context) {
    final photos = widget.photoUrls;
    return SizedBox(
      height: 330,
      child: Stack(
        fit: StackFit.expand,
        children: [
          if (photos.isEmpty)
            Container(color: AppColors.soft, child: const Icon(Icons.apartment, size: 48, color: AppColors.inactive))
          else
            GestureDetector(
              onTap: _openFullScreen,
              child: PageView.builder(
                itemCount: photos.length,
                onPageChanged: (index) => setState(() => _current = index),
                itemBuilder: (context, index) => CachedNetworkImage(
                  imageUrl: photos[index],
                  fit: BoxFit.cover,
                  placeholder: (context, url) => Container(color: AppColors.soft),
                  errorWidget: (context, url, error) => Container(color: AppColors.soft, child: const Icon(Icons.broken_image_outlined)),
                ),
              ),
            ),
          SafeArea(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 0),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  IconCircleButton(icon: Icons.arrow_back, tooltip: 'Back', onPressed: widget.onBack),
                  const Spacer(),
                  IconCircleButton(icon: Icons.ios_share, tooltip: 'Share', onPressed: widget.onShare),
                  const SizedBox(width: 10),
                  IconCircleButton(
                    icon: widget.isSaved ? Icons.favorite : Icons.favorite_border,
                    tooltip: widget.isSaved ? 'Remove from saved' : 'Save',
                    onPressed: widget.onHeart,
                  ),
                ],
              ),
            ),
          ),
          if (photos.isNotEmpty)
            Positioned(
              right: 16,
              bottom: 16,
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                decoration: BoxDecoration(color: AppColors.ink.withValues(alpha: 0.75), borderRadius: BorderRadius.circular(999)),
                child: Text('${_current + 1} / ${photos.length}', style: AppText.small.copyWith(color: AppColors.white)),
              ),
            ),
        ],
      ),
    );
  }
}

// Black full-screen viewer: swipe between photos, pinch to zoom
class FullScreenGallery extends StatelessWidget {
  final List<String> photoUrls;
  final int startIndex;

  const FullScreenGallery({super.key, required this.photoUrls, required this.startIndex});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.ink,
      appBar: AppBar(backgroundColor: AppColors.ink, foregroundColor: AppColors.white, iconTheme: const IconThemeData(color: AppColors.white)),
      body: PageView.builder(
        controller: PageController(initialPage: startIndex),
        itemCount: photoUrls.length,
        itemBuilder: (context, index) => InteractiveViewer(
          child: Center(child: CachedNetworkImage(imageUrl: photoUrls[index], fit: BoxFit.contain)),
        ),
      ),
    );
  }
}
