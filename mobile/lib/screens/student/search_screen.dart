import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text.dart';
import '../../core/widgets/empty_state.dart';
import '../../core/widgets/error_retry.dart';
import '../../core/widgets/listing_card.dart';
import '../../core/widgets/skeleton_cards.dart';
import '../../models/search_filters.dart';
import '../../providers/profile_provider.dart';
import '../../providers/saved_provider.dart';
import '../../providers/search_provider.dart';
import 'widgets/active_filter_chips.dart';
import 'widgets/choice_sheet.dart';
import 'widgets/filters_sheet.dart';
import 'widgets/search_top_bar.dart';

// M08. Results for the chosen university and filters. The list loads more when you scroll to the end.
class SearchScreen extends StatefulWidget {
  const SearchScreen({super.key});

  @override
  State<SearchScreen> createState() => _SearchScreenState();
}

class _SearchScreenState extends State<SearchScreen> {
  static const _allUniversities = 'all';
  final ScrollController _scrollController = ScrollController();

  @override
  void initState() {
    super.initState();
    _scrollController.addListener(_loadMoreNearEnd);
    WidgetsBinding.instance.addPostFrameCallback((_) => _start());
  }

  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  // First visit: find out the student's university, then run the first search
  Future<void> _start() async {
    final profile = context.read<ProfileProvider>();
    final search = context.read<SearchProvider>();
    context.read<SavedProvider>().load();
    await profile.load();
    if (!mounted) return;
    // A search that already ran (the tab was opened before) is kept
    if (search.results.isEmpty && !search.isLoading) {
      search.setStartUniversity(profile.universityId);
      search.search();
    }
  }

  void _loadMoreNearEnd() {
    if (_scrollController.position.extentAfter < 300) context.read<SearchProvider>().loadMore();
  }

  Future<void> _pickUniversity() async {
    final profile = context.read<ProfileProvider>();
    final search = context.read<SearchProvider>();
    final picked = await showChoiceSheet(
      context: context,
      title: 'University',
      options: {
        _allUniversities: 'All universities',
        for (final item in profile.universities) item['_id'].toString(): item['name'].toString(),
      },
      selectedKey: search.universityId ?? _allUniversities,
    );
    if (picked != null) search.setUniversity(picked == _allUniversities ? null : picked);
  }

  Future<void> _pickSort() async {
    final search = context.read<SearchProvider>();
    final picked = await showChoiceSheet(
      context: context,
      title: 'Sort by',
      options: FilterOptions.sorts,
      selectedKey: search.sortKey,
    );
    if (picked != null) search.setSort(picked);
  }

  void _openFilters() {
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      constraints: BoxConstraints(maxHeight: MediaQuery.of(context).size.height * 0.9),
      builder: (context) => const FiltersSheet(),
    );
  }

  Future<void> _toggleSaved(String listingId) async {
    final error = await context.read<SavedProvider>().toggle(listingId);
    if (error != null && mounted) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(error)));
    }
  }

  @override
  Widget build(BuildContext context) {
    final search = context.watch<SearchProvider>();
    final profile = context.watch<ProfileProvider>();
    final saved = context.watch<SavedProvider>();
    final shortName = search.universityId == null ? null : profile.shortNameOf(search.universityId);
    final chips = search.filters.chips;

    return Scaffold(
      body: SafeArea(
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 12, 20, 12),
              child: SearchTopBar(
                universityName: shortName ?? 'All universities',
                activeFilterCount: chips.length,
                onUniversityTap: _pickUniversity,
                onFilterTap: _openFilters,
              ),
            ),
            if (chips.isNotEmpty)
              Padding(
                padding: const EdgeInsets.only(left: 20, bottom: 8),
                child: ActiveFilterChips(chips: chips, onRemove: search.removeFilter, onClearAll: search.clearFilters),
              ),
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 4, 20, 12),
              child: _buildTitleRow(search, shortName),
            ),
            Expanded(child: _buildResults(search, saved, shortName)),
          ],
        ),
      ),
    );
  }

  Widget _buildTitleRow(SearchProvider search, String? shortName) {
    final homes = search.total == 1 ? 'home' : 'homes';
    final title = shortName == null ? '${search.total} $homes' : '${search.total} $homes near $shortName';
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(title, style: AppText.heading),
              const SizedBox(height: 2),
              Text('Total adds generator, utilities and transport.', style: AppText.small),
            ],
          ),
        ),
        TextButton.icon(
          onPressed: _pickSort,
          style: TextButton.styleFrom(minimumSize: const Size(44, 44)),
          icon: const Icon(Icons.swap_vert, size: 18, color: AppColors.ink),
          label: Text(FilterOptions.sorts[search.sortKey]!, style: AppText.caption.copyWith(color: AppColors.ink)),
        ),
      ],
    );
  }

  Widget _buildResults(SearchProvider search, SavedProvider saved, String? shortName) {
    if (search.isLoading && search.results.isEmpty) {
      return const SkeletonList(count: 2, hasPhoto: true);
    }
    if (search.errorMessage != null) return ErrorRetry(message: search.errorMessage!, onRetry: search.search);

    return RefreshIndicator(
      color: AppColors.ink,
      onRefresh: search.search,
      child: search.results.isEmpty
          ? ListView(
              physics: const AlwaysScrollableScrollPhysics(),
              children: [
                SizedBox(
                  height: 420,
                  child: EmptyState(
                    icon: Icons.search_off,
                    title: 'No homes found',
                    text: 'Try a different university or fewer filters.',
                    buttonText: search.filters.chips.isEmpty ? 'Choose another university' : 'Clear filters',
                    onButtonPressed: search.filters.chips.isEmpty ? _pickUniversity : search.clearFilters,
                  ),
                ),
              ],
            )
          : ListView.separated(
              controller: _scrollController,
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 24),
              itemCount: search.results.length + (search.hasMore ? 1 : 0),
              separatorBuilder: (context, index) => const SizedBox(height: 16),
              itemBuilder: (context, index) {
                // The last row is the "loading more" spinner
                if (index == search.results.length) {
                  return const PhotoCardSkeleton();
                }
                final listing = search.results[index];
                return ListingCard(
                  listing: listing,
                  campusName: shortName,
                  isSaved: saved.isSaved(listing.id),
                  onTap: () => context.push('/listing/${listing.id}'),
                  onHeartTap: () => _toggleSaved(listing.id),
                );
              },
            ),
    );
  }
}
