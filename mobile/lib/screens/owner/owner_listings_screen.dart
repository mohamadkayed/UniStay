import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/api/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text.dart';
import '../../core/widgets/app_chip.dart';
import '../../core/widgets/empty_state.dart';
import '../../core/widgets/error_retry.dart';
import '../../core/widgets/icon_circle_button.dart';
import '../../core/widgets/skeleton_cards.dart';
import '../../core/widgets/section_label.dart';
import '../../models/listing.dart';
import '../../services/owner_service.dart';
import 'widgets/availability_sheet.dart';
import 'widgets/owner_listing_card.dart';

// M20. All the owner's listings, with filters.
class OwnerListingsScreen extends StatefulWidget {
  final String? initialFilter; // from the dashboard: "needs" or "rejected"

  const OwnerListingsScreen({super.key, this.initialFilter});

  @override
  State<OwnerListingsScreen> createState() => _OwnerListingsScreenState();
}

class _OwnerListingsScreenState extends State<OwnerListingsScreen> {
  // chip key -> text. The key is also what the server filter uses (see _statusOf).
  static const _chips = {'all': 'All', 'approved': 'Approved', 'pending': 'Pending', 'rejected': 'Rejected', 'hidden': 'Hidden', 'draft': 'Draft'};

  final OwnerService _service = OwnerService();
  final ScrollController _scrollController = ScrollController();
  final TextEditingController _searchController = TextEditingController();
  List<Listing> _listings = [];
  Map<String, int> _counts = {};
  late String _filter = widget.initialFilter ?? 'all';
  int _page = 1;
  int _totalPages = 1;
  bool _isLoading = true;
  bool _isLoadingMore = false;
  bool _isSearching = false;
  String? _errorMessage;

  @override
  void initState() {
    super.initState();
    _scrollController.addListener(_onScroll);
    _load();
  }

  @override
  void didUpdateWidget(OwnerListingsScreen oldWidget) {
    super.didUpdateWidget(oldWidget);
    // The dashboard sends us here again with another filter
    if (widget.initialFilter != oldWidget.initialFilter) {
      _filter = widget.initialFilter ?? 'all';
      _load();
    }
  }

  @override
  void dispose() {
    _scrollController.dispose();
    _searchController.dispose();
    super.dispose();
  }

  // The chip "Approved" shows live listings only. Hidden ones have their own chip.
  String? _statusOf(String filter) {
    if (filter == 'all' || filter == 'needs') return null;
    return filter == 'approved' ? 'live' : filter;
  }

  int _countOf(String filter) {
    if (filter == 'approved') return _counts['live'] ?? 0;
    return _counts[filter] ?? 0;
  }

  Future<void> _load({bool showSkeleton = true}) async {
    if (showSkeleton) setState(() => _isLoading = true);
    try {
      final result = await _service.getMyListings(status: _statusOf(_filter), needsConfirmation: _filter == 'needs');
      if (!mounted) return;
      setState(() {
        _listings = result.page.items;
        _counts = result.counts;
        _page = 1;
        _totalPages = result.page.totalPages;
        _errorMessage = null;
      });
    } on ApiException catch (error) {
      if (mounted) setState(() => _errorMessage = error.message);
    }
    if (mounted) setState(() => _isLoading = false);
  }

  void _onScroll() {
    final isNearEnd = _scrollController.position.pixels > _scrollController.position.maxScrollExtent - 300;
    if (isNearEnd && !_isLoadingMore && _page < _totalPages) _loadMore();
  }

  Future<void> _loadMore() async {
    setState(() => _isLoadingMore = true);
    try {
      final result = await _service.getMyListings(status: _statusOf(_filter), needsConfirmation: _filter == 'needs', page: _page + 1);
      if (!mounted) return;
      setState(() {
        _listings = [..._listings, ...result.page.items];
        _page = result.page.page;
        _totalPages = result.page.totalPages;
      });
    } on ApiException catch (error) {
      _showMessage(error.message);
    }
    if (mounted) setState(() => _isLoadingMore = false);
  }

  void _showMessage(String text) {
    if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(text)));
  }

  Future<void> _openAndReload(String path) async {
    await context.push(path);
    if (mounted) _load(showSkeleton: false);
  }

  Future<void> _onMainAction(Listing listing) async {
    switch (listing.ownerStatus) {
      case 'approved':
      case 'hidden':
        final isSaved = await showAvailabilitySheet(context, listing);
        if (isSaved && mounted) {
          _showMessage('Availability confirmed.');
          _load(showSkeleton: false);
        }
      case 'pending':
        _openAndReload('/owner/listing/${listing.id}/preview');
      default:
        _openAndReload('/owner/listing/${listing.id}/edit');
    }
  }

  Future<void> _setAvailable(Listing listing, bool isAvailable) async {
    final rooms = isAvailable ? (listing.availableRooms > 0 ? listing.availableRooms : 1).clamp(1, listing.capacity) : 0;
    try {
      await _service.confirmAvailability(listing.id, isAvailable: isAvailable, availableRooms: rooms);
      _showMessage(isAvailable ? 'Marked as available.' : 'Marked as full.');
      if (mounted) _load(showSkeleton: false);
    } on ApiException catch (error) {
      _showMessage(error.message);
    }
  }

  Future<void> _delete(Listing listing) async {
    final shouldDelete = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete this listing?'),
        content: Text('"${listing.title}" and its photos will be deleted. This cannot be undone.'),
        actions: [
          TextButton(onPressed: () => Navigator.of(context).pop(false), child: const Text('Cancel')),
          TextButton(onPressed: () => Navigator.of(context).pop(true), child: const Text('Delete', style: TextStyle(color: AppColors.redText))),
        ],
      ),
    );
    if (shouldDelete != true) return;
    try {
      await _service.delete(listing.id);
      _showMessage('Listing deleted.');
      if (mounted) _load(showSkeleton: false);
    } on ApiException catch (error) {
      _showMessage(error.message);
    }
  }

  List<Listing> get _visible {
    final query = _searchController.text.trim().toLowerCase();
    if (query.isEmpty) return _listings;
    return _listings.where((listing) => listing.title.toLowerCase().contains(query)).toList();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _buildHeader(),
            SizedBox(
              height: 52,
              child: ListView(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 4),
                children: [
                  for (final chip in _chips.entries) ...[
                    AppChip(
                      text: '${chip.value} ${_countOf(chip.key)}',
                      isSelected: _filter == chip.key,
                      onTap: () {
                        setState(() => _filter = chip.key);
                        _load();
                      },
                    ),
                    const SizedBox(width: 8),
                  ],
                  if (_filter == 'needs') AppChip(text: 'Needs a check', isSelected: true, onTap: () {}),
                ],
              ),
            ),
            Expanded(child: _buildBody()),
          ],
        ),
      ),
    );
  }

  Widget _buildHeader() {
    return Padding(
      padding: const EdgeInsets.fromLTRB(20, 12, 20, 8),
      child: _isSearching
          ? TextField(
              controller: _searchController,
              autofocus: true,
              onChanged: (_) => setState(() {}),
              style: AppText.body,
              decoration: InputDecoration(
                hintText: 'Search my listings',
                suffixIcon: IconButton(
                  icon: const Icon(Icons.close),
                  tooltip: 'Close search',
                  onPressed: () => setState(() {
                    _isSearching = false;
                    _searchController.clear();
                  }),
                ),
              ),
            )
          : Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const SectionLabel('Property owner'),
                      const SizedBox(height: 4),
                      Text('My listings', style: AppText.title),
                    ],
                  ),
                ),
                IconCircleButton(icon: Icons.search, tooltip: 'Search', onPressed: () => setState(() => _isSearching = true)),
              ],
            ),
    );
  }

  Widget _buildBody() {
    if (_isLoading) {
      return const SkeletonList(count: 3);
    }
    if (_errorMessage != null) return ErrorRetry(message: _errorMessage!, onRetry: _load);

    final visible = _visible;
    if (visible.isEmpty) {
      final hasNone = _listings.isEmpty && _filter == 'all';
      return EmptyState(
        icon: Icons.apartment_outlined,
        title: hasNone ? 'No listings yet' : 'Nothing here',
        text: hasNone ? 'Add your first home and students can find it.' : 'No listings match this filter.',
        buttonText: hasNone ? 'Create your first listing' : 'Show all',
        onButtonPressed: () {
          if (hasNone) {
            context.push('/owner/listing/new');
          } else {
            setState(() => _filter = 'all');
            _load();
          }
        },
      );
    }
    return RefreshIndicator(
      color: AppColors.ink,
      onRefresh: () => _load(showSkeleton: false),
      child: ListView.separated(
        controller: _scrollController,
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        itemCount: visible.length + (_isLoadingMore ? 1 : 0),
        separatorBuilder: (context, index) => const SizedBox(height: 12),
        itemBuilder: (context, index) {
          if (index == visible.length) return const RowCardSkeleton();
          final listing = visible[index];
          return OwnerListingCard(
            listing: listing,
            onMainAction: () => _onMainAction(listing),
            onEdit: () => _openAndReload('/owner/listing/${listing.id}/edit'),
            onDelete: () => _delete(listing),
            onAvailabilityChanged: (value) => _setAvailable(listing, value),
          );
        },
      ),
    );
  }
}
