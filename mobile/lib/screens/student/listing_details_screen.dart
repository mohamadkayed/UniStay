import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import 'package:share_plus/share_plus.dart';
import '../../core/api/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text.dart';
import '../../core/widgets/error_retry.dart';
import '../../core/widgets/listing_card.dart';
import '../../core/widgets/loading_skeleton.dart';
import '../../core/widgets/primary_button.dart';
import '../../core/widgets/section_label.dart';
import '../../core/widgets/status_pill.dart';
import '../../models/listing.dart';
import '../../models/review.dart';
import '../../providers/profile_provider.dart';
import '../../providers/saved_provider.dart';
import '../../services/listing_service.dart';
import 'details/commute_section.dart';
import 'details/cost_card.dart';
import 'details/facts_and_amenities.dart';
import 'details/photo_gallery.dart';
import 'details/reviews_and_owner.dart';
import 'details/send_inquiry_sheet.dart';
import 'widgets/report_sheet.dart';

// M10. Everything about one dorm, with the "Send inquiry" bar at the bottom.
class ListingDetailsScreen extends StatefulWidget {
  final String listingId;
  const ListingDetailsScreen({super.key, required this.listingId});

  @override
  State<ListingDetailsScreen> createState() => _ListingDetailsScreenState();
}

class _ListingDetailsScreenState extends State<ListingDetailsScreen> {
  final ListingService _service = ListingService();
  Listing? _listing;
  Review? _latestReview;
  bool _isLoading = true;
  String? _errorMessage;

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
    final profile = context.read<ProfileProvider>();
    final saved = context.read<SavedProvider>();
    try {
      await Future.wait([profile.load(), saved.load()]);
      final listing = await _service.getById(widget.listingId);
      // A failed reviews call must not hide the whole page
      final reviews = await _service.getReviews(widget.listingId).catchError((_) => <Review>[]);
      if (!mounted) return;
      setState(() {
        _listing = listing;
        _latestReview = reviews.isEmpty ? null : reviews.first;
      });
    } on ApiException catch (error) {
      if (mounted) setState(() => _errorMessage = error.message);
    }
    if (mounted) setState(() => _isLoading = false);
  }

  void _share() {
    final listing = _listing!;
    SharePlus.instance.share(ShareParams(
      text: '${listing.title} in ${listing.city}: ${formatMoney(listing.rent)}/month, '
          'true total ${formatMoney(listing.cost.monthly)}/month. Found on UniStay.',
    ));
  }

  Future<void> _toggleSaved() async {
    final error = await context.read<SavedProvider>().toggle(widget.listingId);
    if (error != null && mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(error)));
  }

  Future<void> _sendInquiry() async {
    final requestId = await showModalBottomSheet<String>(
      context: context,
      isScrollControlled: true,
      builder: (context) => SendInquirySheet(listingId: widget.listingId),
    );
    if (requestId != null && mounted) context.pushReplacement('/inquiry/$requestId');
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) return const _DetailsSkeleton();
    if (_errorMessage != null || _listing == null) {
      return Scaffold(
        appBar: AppBar(),
        body: ErrorRetry(message: _errorMessage ?? 'Could not load this home.', onRetry: _load),
      );
    }

    final listing = _listing!;
    final profile = context.watch<ProfileProvider>();
    final saved = context.watch<SavedProvider>();
    final myCampusId = profile.universityId;
    final myDistance = listing.nearbyCampuses.where((campus) => campus.campusId == myCampusId).firstOrNull;

    return Scaffold(
      body: ListView(
        padding: EdgeInsets.zero,
        children: [
          PhotoGallery(
            photoUrls: listing.photoUrls,
            isSaved: saved.isSaved(listing.id),
            onBack: () => context.canPop() ? context.pop() : context.go('/student/home'),
            onShare: _share,
            onHeart: _toggleSaved,
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 16, 20, 24),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    if (listing.roomType.isNotEmpty) StatusPill(text: listing.roomType[0].toUpperCase() + listing.roomType.substring(1), tone: PillTone.dark),
                    if (listing.ownerVerified) const StatusPill(text: 'Verified', tone: PillTone.green, icon: Icons.check),
                    StatusPill(text: listing.isAvailable ? 'Available' : 'Not available', tone: listing.isAvailable ? PillTone.green : PillTone.neutral),
                  ],
                ),
                const SizedBox(height: 12),
                Text(listing.title, style: AppText.titleMedium),
                const SizedBox(height: 8),
                Wrap(
                  spacing: 16,
                  runSpacing: 4,
                  children: [
                    if (listing.ratingCount > 0)
                      Row(mainAxisSize: MainAxisSize.min, children: [
                        const Icon(Icons.star, size: 16, color: AppColors.ink),
                        Text(' ${listing.ratingAvg.toStringAsFixed(1)} (${listing.ratingCount})', style: AppText.caption.copyWith(color: AppColors.ink)),
                      ]),
                    if (myDistance != null)
                      Row(mainAxisSize: MainAxisSize.min, children: [
                        const Icon(Icons.directions_walk, size: 16, color: AppColors.muted),
                        Text(' ${(myDistance.distanceKm * 12).round()} min walk to ${profile.shortNameOf(myCampusId)}', style: AppText.caption),
                      ]),
                  ],
                ),
                const SizedBox(height: 20),
                FactTiles(listing: listing),
                const SizedBox(height: 20),
                CostCard(listing: listing, onOpenCalculator: () => context.push('/cost-calculator/${listing.id}')),
                const SizedBox(height: 24),
                const SectionLabel('About this home'),
                const SizedBox(height: 8),
                Text(listing.description, style: AppText.body),
                const SizedBox(height: 24),
                AmenitiesGrid(amenities: listing.amenities),
                const SizedBox(height: 24),
                CommuteSection(campuses: listing.nearbyCampuses, myCampusId: myCampusId, nameOf: profile.shortNameOf),
                const SizedBox(height: 24),
                ReviewsSection(
                  listing: listing,
                  latest: _latestReview,
                  // TODO: open the "all reviews" screen when it is built
                  onSeeAll: () => ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('All reviews are coming soon.'))),
                ),
                const SizedBox(height: 24),
                OwnerCard(listing: listing),
                const SizedBox(height: 8),
                Center(
                  child: TextButton.icon(
                    onPressed: () => showReportSheet(
                      context: context,
                      listingId: listing.id,
                      listingTitle: listing.title,
                      ownerId: listing.ownerId,
                      ownerName: listing.ownerName,
                    ),
                    style: TextButton.styleFrom(minimumSize: const Size(44, 44)),
                    icon: const Icon(Icons.flag_outlined, size: 18, color: AppColors.muted),
                    label: Text('Report this listing', style: AppText.caption),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
      bottomNavigationBar: _BottomBar(listing: listing, onSend: _sendInquiry),
    );
  }
}

// White bar that stays at the bottom: price on the left, "Send inquiry" on the right
class _BottomBar extends StatelessWidget {
  final Listing listing;
  final VoidCallback onSend;
  const _BottomBar({required this.listing, required this.onSend});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.fromLTRB(20, 12, 20, 12),
      decoration: const BoxDecoration(color: AppColors.white, border: Border(top: BorderSide(color: AppColors.line))),
      child: SafeArea(
        child: Row(
          children: [
            Expanded(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text.rich(TextSpan(children: [
                    TextSpan(text: formatMoney(listing.rent), style: AppText.heading),
                    TextSpan(text: ' /month', style: AppText.caption),
                  ])),
                  Text('Total ${formatMoney(listing.cost.monthly)} per month', style: AppText.small),
                ],
              ),
            ),
            SizedBox(width: 160, child: PrimaryButton(text: 'Send inquiry', onPressed: onSend)),
          ],
        ),
      ),
    );
  }
}

class _DetailsSkeleton extends StatelessWidget {
  const _DetailsSkeleton();

  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      body: SafeArea(
        child: Padding(
          padding: EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              LoadingSkeleton(height: 250, radius: 16),
              SizedBox(height: 16),
              LoadingSkeleton(height: 28, width: 220),
              SizedBox(height: 12),
              LoadingSkeleton(height: 90, radius: 16),
              SizedBox(height: 12),
              LoadingSkeleton(height: 160, radius: 16),
            ],
          ),
        ),
      ),
    );
  }
}
