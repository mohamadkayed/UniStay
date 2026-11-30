import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../widgets/app_bottom_nav.dart';

// The frame around the 5 student tabs: the current tab on top, the bottom bar below
class StudentShell extends StatelessWidget {
  final StatefulNavigationShell navigationShell;
  const StudentShell({super.key, required this.navigationShell});

  static const _items = [
    NavItem('Home', Icons.home_outlined),
    NavItem('Search', Icons.search),
    NavItem('Saved', Icons.favorite_border),
    NavItem('Messages', Icons.chat_bubble_outline),
    NavItem('Profile', Icons.person_outline),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: navigationShell,
      bottomNavigationBar: AppBottomNav(
        items: _items,
        currentIndex: navigationShell.currentIndex,
        onTap: (index) => navigationShell.goBranch(index, initialLocation: index == navigationShell.currentIndex),
      ),
    );
  }
}
