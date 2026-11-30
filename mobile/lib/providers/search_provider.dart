import 'package:flutter/foundation.dart';
import '../core/api/api_client.dart';
import '../models/listing.dart';
import '../models/search_filters.dart';
import '../services/listing_service.dart';

// The search: which university, which filters, which order, and the results page by page.
// The filter chips and the filter sheet both read and change this.
class SearchProvider extends ChangeNotifier {
  static const _pageSize = 10;
  final ListingService _service = ListingService();

  String? universityId;
  SearchFilters filters = SearchFilters();
  String sortKey = 'best';

  List<Listing> results = [];
  int total = 0;
  int _page = 1;
  int _totalPages = 1;
  bool isLoading = false;
  bool isLoadingMore = false;
  String? errorMessage;
  int _requestNumber = 0; // an old answer must not replace a newer one

  bool get hasMore => _page < _totalPages;

  Map<String, dynamic> _query(SearchFilters source) {
    return {
      ...source.toQuery(universityId: universityId),
      if (sortKey != 'best') 'sort': sortKey,
    };
  }

  // The first time the Search tab opens: start with the student's own university
  void setStartUniversity(String? id) {
    if (universityId != null || id == null) return;
    universityId = id;
  }

  Future<void> search() async {
    final myRequest = ++_requestNumber;
    isLoading = true;
    errorMessage = null;
    notifyListeners();
    try {
      final page = await _service.search(filters: _query(filters), page: 1, limit: _pageSize);
      if (myRequest != _requestNumber) return;
      results = page.items;
      total = page.total;
      _page = page.page;
      _totalPages = page.totalPages;
    } on ApiException catch (error) {
      if (myRequest != _requestNumber) return;
      errorMessage = error.message;
    }
    isLoading = false;
    notifyListeners();
  }

  Future<void> loadMore() async {
    if (isLoading || isLoadingMore || !hasMore) return;
    isLoadingMore = true;
    notifyListeners();
    try {
      final page = await _service.search(filters: _query(filters), page: _page + 1, limit: _pageSize);
      results = [...results, ...page.items];
      _page = page.page;
      _totalPages = page.totalPages;
    } on ApiException {
      // Stay on this page: scrolling to the end tries again
    }
    isLoadingMore = false;
    notifyListeners();
  }

  // How many homes a filter set finds (for the "Show N homes" button). Returns null if it fails.
  Future<int?> countFor(SearchFilters draft) async {
    try {
      final page = await _service.search(filters: _query(draft), page: 1, limit: 1);
      return page.total;
    } on ApiException {
      return null;
    }
  }

  void applyFilters(SearchFilters newFilters) {
    filters = newFilters;
    search();
  }

  void removeFilter(String id) {
    filters = filters.copy()..remove(id);
    search();
  }

  void clearFilters() {
    filters = SearchFilters();
    search();
  }

  void setUniversity(String? id) {
    universityId = id;
    search();
  }

  void setSort(String key) {
    sortKey = key;
    search();
  }

  void reset() {
    universityId = null;
    filters = SearchFilters();
    sortKey = 'best';
    results = [];
    total = 0;
    errorMessage = null;
    isLoading = false;
    _requestNumber++;
  }
}
