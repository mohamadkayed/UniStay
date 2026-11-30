import 'package:flutter/material.dart';
import '../theme/app_colors.dart';

// A gray placeholder box with a gentle light that moves across it while data loads
class LoadingSkeleton extends StatefulWidget {
  final double height;
  final double? width;
  final double radius;

  const LoadingSkeleton({super.key, this.height = 16, this.width, this.radius = 12});

  @override
  State<LoadingSkeleton> createState() => _LoadingSkeletonState();
}

class _LoadingSkeletonState extends State<LoadingSkeleton> with SingleTickerProviderStateMixin {
  late final AnimationController _controller =
      AnimationController(vsync: this, duration: const Duration(milliseconds: 1400))..repeat();

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _controller,
      builder: (context, child) {
        // The light starts left of the box and ends right of it
        final slide = -1 + 3 * _controller.value;
        return Container(
          height: widget.height,
          width: widget.width,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(widget.radius),
            gradient: LinearGradient(
              begin: Alignment(slide - 1, 0),
              end: Alignment(slide + 1, 0),
              colors: const [AppColors.soft, AppColors.paper, AppColors.soft],
              stops: const [0.25, 0.5, 0.75],
            ),
          ),
        );
      },
    );
  }
}
