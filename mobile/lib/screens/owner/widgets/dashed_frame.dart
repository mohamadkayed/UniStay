import 'dart:ui' show PathMetric;
import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';

// A rounded dashed frame with a small mono label sitting on its top border
class DashedFrame extends StatelessWidget {
  final String label;
  final Widget child;

  const DashedFrame({super.key, required this.label, required this.child});

  @override
  Widget build(BuildContext context) {
    return Stack(
      clipBehavior: Clip.none,
      children: [
        CustomPaint(
          painter: _DashedBorderPainter(),
          child: Padding(padding: const EdgeInsets.fromLTRB(12, 22, 12, 12), child: child),
        ),
        Positioned(
          top: -8,
          left: 20,
          child: Container(
            color: AppColors.paper, // hides the border behind the label
            padding: const EdgeInsets.symmetric(horizontal: 8),
            child: Text(label.toUpperCase(), style: AppText.label),
          ),
        ),
      ],
    );
  }
}

class _DashedBorderPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = AppColors.inactive
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.5;
    final path = Path()..addRRect(RRect.fromRectAndRadius(Offset.zero & size, const Radius.circular(20)));

    // Walk along the outline and draw 6px dashes with 5px gaps
    for (final PathMetric metric in path.computeMetrics()) {
      var distance = 0.0;
      while (distance < metric.length) {
        canvas.drawPath(metric.extractPath(distance, distance + 6), paint);
        distance += 11;
      }
    }
  }

  @override
  bool shouldRepaint(_DashedBorderPainter oldDelegate) => false;
}
