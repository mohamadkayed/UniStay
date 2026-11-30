import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import '../../core/api/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text.dart';
import '../../core/widgets/app_chip.dart';
import '../../core/widgets/empty_state.dart';
import '../../core/widgets/error_retry.dart';
import '../../core/widgets/info_card.dart';
import '../../core/widgets/skeleton_cards.dart';
import '../../core/widgets/section_label.dart';
import '../../models/listing.dart';
import '../../providers/profile_provider.dart';
import '../../providers/saved_provider.dart';
import '../../services/wishlist_service.dart';
import 'widgets/choice_sheet.dart';
import 'widgets/wishlist_row.dart';

// M12. The homes the student saved, with filters and sort.
class WishlistScreen extends StatefulWidget {
  const WishlistScreen({super.key});

  @override
  State<WishlistScreen> createState() => _WishlistScreenState();
}

class _WishlistScreenState extends State<WishlistScreen> {
  static const _sorts = {'total': 'Total cost', 'recent': 'Recently saved'};
  static const _filters = ['all', 'available', 'unavailable'];

  final WishlistService _service = WishlistService();
  List<Listing> _saved = []; // oldest first, as the server sends them
  bool _isLoading = true;
  String? _errorMessage;
  String _filter = 'all';
  String _sort = 'total';

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });
    try {
      await context.read<ProfileProvider>().load();
      final list = await _service.getSaved();
      if (!mounted) return;
      setState(() => _saved = list);
      await context.read<SavedProvider>().load(force: true);
    } on ApiException catch (error) {
      if (mounted) setState(() => _errorMessage = error.message);
    }
    if (mounted) setState(() => _isLoading = false);
  }

  List<Listing> get _visible {
    var list = _saved.where((listing) {
      if (_filter == 'available') return listing.isAvailable;
      if (_filter == 'unavailable') return !listing.isAvailable;
      return true;
    }).toList();
    if (_sort == 'total') {
      list.sort((first, second) => first.cost.monthly.compareTo(second.cost.monthly));
    } else {
      list = list.reversed.toList();
    }
    return list;
  }

  int _countOf(String filter) {
    if (filter == 'available') return _saved.where((listing) => listing.isAvailable).length;
    if (filter == 'unavailable') return _saved.where((listing) => !listing.isAvailable).length;
    return _saved.length;
  }

  // Takes the home out at once. The snackbar can bring it back.
  Future<void> _remove(Listing listing) async {
    final saved = context.read<SavedProvider>();
    final messenger = ScaffoldMessenger.of(context);
    final position = _saved.indexOf(listing);
    setState(() => _saved.remove(listing));

    final error = await saved.toggle(listing.id);
    if (error != null) {
      if (mounted) setState(() => _saved.insert(position, listing));
      messenger.showSnackBar(SnackBar(content: Text(error)));
      return;
    }
    messenger.hideCurrentSnackBar();
    messenger.showSnackBar(SnackBar(
      content: Text('Removed ${listing.title}'),
      action: SnackBarAction(
        label: 'Undo',
        onPressed: () async {
          final undoError = await saved.toggle(listing.id);
          if (undoError == null && mounted) setState(() => _saved.insert(position.clamp(0, _saved.length), listing));
        },
      ),
    ));
  }

  Future<void> _pickSort() async {
    final picked = await showChoiceSheet(context: context, title: 'Sort by', options: _sorts, selectedKey: _sort);
    if (picked != null) setState(() => _sort = picked);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 12, 20, 12),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const SectionLabel('Saved'),
                        const SizedBox(height: 4),
                        Text('Wishlist', style: AppText.title),
                      ],
                    ),
                  ),
                  AppChip(text: 'Sort: ${_sorts[_sort]}', icon: Icons.swap_vert, onTap: _pickSort),
                ],
              ),
            ),
            Expanded(child: _buildBody()),
          ],
        ),
      ),
    );
  }

  Widget _buildBody() {
    if (_isLoading) {
      return const SkeletonList(count: 3);
    }
    if (_errorMessage != null) return ErrorRetry(message: _errorMessage!, onRetry: _load);
    if (_saved.isEmpty) {
      return EmptyState(
        icon: Icons.favorite_border,
        title: 'No saved homes yet',
        text: 'Tap the heart on any home to save it here and get price-drop alerts.',
        buttonText: 'Find a home',
        onButtonPressed: () => context.go('/student/search'),
      );
    }

    final profile = context.watch<ProfileProvider>();
    final visible = _visible;
    return RefreshIndicator(
      color: AppColors.ink,
      onRefresh: _load,
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(20, 0, 20, 24),
        children: [
          SizedBox(
            height: 44,
            child: ListView(
              scrollDirection: Axis.horizontal,
              children: [
                for (final filter in _filters) ...[
                  AppChip(
                    text: '${filter == 'all' ? 'All' : filter == 'available' ? 'Available' : 'Not available'} ${_countOf(filter)}',
                    isSelected: _filter == filter,
                    onTap: () => setState(() => _filter = filter),
                  ),
                  const SizedBox(width: 8),
                ],
              ],
            ),
          ),
          const SizedBox(height: 12),
          if (visible.isEmpty) Padding(padding: const EdgeInsets.all(24), child: Center(child: Text('No homes in this list.', style: AppText.body.copyWith(color: AppColors.muted)))),
          for (final listing in visible) ...[
            WishlistRow(
              listing: listing,
              campusName: profile.universityId == null ? null : profile.shortNameOf(profile.universityId),
              onTap: () => context.push('/listing/${listing.id}'),
              onRemove: () => _remove(listing),
            ),
            const SizedBox(height: 12),
          ],
          const SizedBox(height: 4),
          const InfoCard(icon: Icons.compare_arrows, text: 'Side-by-side comparison of saved homes is on the UniStay website.'),
        ],
      ),
    );
  }
}
