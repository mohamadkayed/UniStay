import 'dart:async';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/widgets/app_chip.dart';
import '../../../core/widgets/primary_button.dart';
import '../../../core/widgets/section_label.dart';
import '../../../core/widgets/segmented_tabs.dart';
import '../../../core/widgets/sheet_handle.dart';
import '../../../models/search_filters.dart';
import '../../../providers/search_provider.dart';

// M09. Works on a copy (_draft). "Show N homes" copies it into SearchProvider.
class FiltersSheet extends StatefulWidget {
  const FiltersSheet({super.key});

  @override
  State<FiltersSheet> createState() => _FiltersSheetState();
}

class _FiltersSheetState extends State<FiltersSheet> {
  late final SearchFilters _draft = context.read<SearchProvider>().filters.copy();
  int? _count; // how many homes the draft finds, null while unknown
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _updateCount();
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  // Changes the draft, then asks the server for the new count (after the user stops moving a slider)
  void _change(VoidCallback change) {
    setState(change);
    _updateCount();
  }

  void _updateCount() {
    _timer?.cancel();
    setState(() => _count = null);
    _timer = Timer(const Duration(milliseconds: 400), () async {
      final count = await context.read<SearchProvider>().countFor(_draft);
      if (mounted) setState(() => _count = count);
    });
  }

  @override
  Widget build(BuildContext context) {
    final roomKeys = FilterOptions.roomTypes.values.toList();
    final hasUniversity = context.read<SearchProvider>().universityId != null;

    return SafeArea(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          const SheetHandle(),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text('Filters', style: AppText.heading),
                TextButton(onPressed: () => _change(_draft.reset), child: const Text('Reset')),
              ],
            ),
          ),
          Flexible(
            child: SingleChildScrollView(
              padding: const EdgeInsets.symmetric(horizontal: 20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _sectionHeader('Monthly rent', '\$${_draft.rent.start.round()} – \$${_draft.rent.end.round()}'),
                  RangeSlider(
                    values: _draft.rent,
                    min: FilterOptions.rentMin,
                    max: FilterOptions.rentMax,
                    divisions: 80,
                    activeColor: AppColors.ink,
                    inactiveColor: AppColors.line,
                    onChanged: (values) => _change(() => _draft.rent = values),
                  ),
                  _sectionHeader('Max true monthly cost', _draft.hasMaxTotal ? '\$${_draft.maxTotal.round()}' : 'No limit'),
                  Slider(
                    value: _draft.maxTotal,
                    min: FilterOptions.totalMin,
                    max: FilterOptions.totalMax,
                    divisions: 100,
                    activeColor: AppColors.ink,
                    inactiveColor: AppColors.line,
                    onChanged: (value) => _change(() => _draft.maxTotal = value),
                  ),
                  const SizedBox(height: 8),
                  const SectionLabel('Room type'),
                  const SizedBox(height: 8),
                  SegmentedTabs(
                    tabs: FilterOptions.roomTypes.keys.toList(),
                    selectedIndex: roomKeys.indexOf(_draft.roomType ?? ''),
                    // Tapping the chosen one again turns it off
                    onChanged: (index) => _change(() => _draft.roomType = _draft.roomType == roomKeys[index] ? null : roomKeys[index]),
                  ),
                  const SizedBox(height: 20),
                  const SectionLabel('Max commute to campus'),
                  const SizedBox(height: 8),
                  SegmentedTabs(
                    tabs: FilterOptions.commuteMinutes.map((minutes) => minutes == null ? 'Any' : '$minutes min').toList(),
                    selectedIndex: FilterOptions.commuteMinutes.indexOf(_draft.commuteMinutes),
                    onChanged: (index) => _change(() => _draft.commuteMinutes = FilterOptions.commuteMinutes[index]),
                  ),
                  if (!hasUniversity) ...[
                    const SizedBox(height: 6),
                    Text('Choose a university first to use this filter.', style: AppText.small),
                  ],
                  const SizedBox(height: 20),
                  const SectionLabel('Amenities'),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: FilterOptions.amenities.entries.map((entry) {
                      final key = entry.key;
                      return AppChip(
                        text: entry.value.$1,
                        icon: entry.value.$2,
                        isSelected: _draft.amenities.contains(key),
                        onTap: () => _change(() {
                          if (!_draft.amenities.remove(key)) _draft.amenities.add(key);
                        }),
                      );
                    }).toList(),
                  ),
                  const SizedBox(height: 20),
                ],
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 8, 20, 16),
            child: PrimaryButton(
              text: _count == null ? 'Show homes' : 'Show $_count ${_count == 1 ? 'home' : 'homes'}',
              onPressed: () {
                context.read<SearchProvider>().applyFilters(_draft);
                Navigator.of(context).pop();
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _sectionHeader(String title, String value) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        SectionLabel(title),
        Text(value, style: AppText.body.copyWith(fontWeight: FontWeight.w600)),
      ],
    );
  }
}
