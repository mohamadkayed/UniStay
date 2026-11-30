import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/widgets/listing_card.dart';
import '../../../models/cost_result.dart';

// A part of the monthly cost, for the donut and its legend
class CostPart {
  final String name;
  final double amount;
  const CostPart(this.name, this.amount);
}

// The black card: Month / Semester / Year, the donut with its legend, and 3 small tiles.
// The totals come from the server (CostResult). The donut only draws the shares of the parts.
class CostSummaryCard extends StatelessWidget {
  final CostResult result;
  final List<CostPart> parts;
  final int periodIndex; // 0 month, 1 semester, 2 year
  final ValueChanged<int> onPeriodChanged;

  const CostSummaryCard({
    super.key,
    required this.result,
    required this.parts,
    required this.periodIndex,
    required this.onPeriodChanged,
  });

  static const _periods = ['Month', 'Semester', 'Year'];
  static const _shades = [AppColors.white, AppColors.onDarkMuted, AppColors.inactive, AppColors.muted, AppColors.line];

  @override
  Widget build(BuildContext context) {
    final totals = [result.monthly, result.semester, result.year];
    final shown = parts.where((part) => part.amount > 0).toList();

    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(color: AppColors.ink, borderRadius: BorderRadius.circular(20)),
      child: Column(
        children: [
          _buildSegments(),
          const SizedBox(height: 20),
          Row(
            children: [
              SizedBox(
                width: 140,
                height: 140,
                child: Stack(
                  alignment: Alignment.center,
                  children: [
                    CustomPaint(size: const Size(140, 140), painter: _DonutPainter(shown.map((part) => part.amount).toList(), _shades)),
                    Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text('per ${_periods[periodIndex].toLowerCase()}', style: AppText.small.copyWith(color: AppColors.onDarkMuted)),
                        Text(formatMoney(totals[periodIndex]), style: AppText.titleMedium.copyWith(color: AppColors.white)),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  children: [
                    for (var index = 0; index < shown.length; index++)
                      Padding(
                        padding: const EdgeInsets.symmetric(vertical: 3),
                        child: Row(
                          children: [
                            Container(width: 8, height: 8, decoration: BoxDecoration(color: _shades[index % _shades.length], shape: BoxShape.circle)),
                            const SizedBox(width: 8),
                            Expanded(child: Text(shown[index].name, style: AppText.caption.copyWith(color: AppColors.onDarkMuted), maxLines: 1, overflow: TextOverflow.ellipsis)),
                            Text(formatMoney(shown[index].amount), style: AppText.caption.copyWith(color: AppColors.white)),
                          ],
                        ),
                      ),
                    Text('Amounts are per month', style: AppText.tiny.copyWith(color: AppColors.inactive)),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 18),
          Row(
            children: [
              _tile('Month', result.monthly),
              const SizedBox(width: 8),
              _tile('Semester · 4 mo', result.semester),
              const SizedBox(width: 8),
              _tile('Year · 12 mo', result.year),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildSegments() {
    return Container(
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(color: AppColors.white.withValues(alpha: 0.12), borderRadius: BorderRadius.circular(12)),
      child: Row(
        children: List.generate(_periods.length, (index) {
          final isSelected = index == periodIndex;
          return Expanded(
            child: InkWell(
              onTap: () => onPeriodChanged(index),
              borderRadius: BorderRadius.circular(9),
              child: Container(
                height: 40,
                alignment: Alignment.center,
                decoration: BoxDecoration(color: isSelected ? AppColors.white : Colors.transparent, borderRadius: BorderRadius.circular(9)),
                child: Text(_periods[index], style: AppText.caption.copyWith(color: isSelected ? AppColors.ink : AppColors.onDarkMuted)),
              ),
            ),
          );
        }),
      ),
    );
  }

  Widget _tile(String label, double amount) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(10),
        decoration: BoxDecoration(color: AppColors.white.withValues(alpha: 0.1), borderRadius: BorderRadius.circular(12)),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(label, style: AppText.tiny.copyWith(color: AppColors.onDarkMuted), maxLines: 1, overflow: TextOverflow.ellipsis),
            const SizedBox(height: 2),
            Text(formatMoney(amount), style: AppText.body.copyWith(color: AppColors.white, fontWeight: FontWeight.w600)),
          ],
        ),
      ),
    );
  }
}

// Draws a ring cut into arcs. The arc of each value is its share of the sum of all values.
class _DonutPainter extends CustomPainter {
  final List<double> values;
  final List<Color> colors;
  _DonutPainter(this.values, this.colors);

  @override
  void paint(Canvas canvas, Size size) {
    final sum = values.fold<double>(0, (total, value) => total + value);
    if (sum == 0) return;

    const thickness = 18.0;
    final rect = Rect.fromLTWH(thickness / 2, thickness / 2, size.width - thickness, size.height - thickness);
    const gap = 0.04; // small space between arcs, in radians
    var start = -math.pi / 2; // start at the top

    for (var index = 0; index < values.length; index++) {
      final sweep = values[index] / sum * 2 * math.pi;
      final paint = Paint()
        ..color = colors[index % colors.length]
        ..style = PaintingStyle.stroke
        ..strokeWidth = thickness;
      canvas.drawArc(rect, start, math.max(sweep - (values.length > 1 ? gap : 0), 0.01), false, paint);
      start += sweep;
    }
  }

  @override
  bool shouldRepaint(_DonutPainter oldDelegate) => oldDelegate.values != values;
}
