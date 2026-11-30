// One choice in the report sheet. serverReason is what POST /api/reports accepts for this target type.
class ReportReason {
  final String key;
  final String serverReason;
  final String title;
  final String subText;

  const ReportReason(this.key, this.serverReason, this.title, this.subText);
}

class ReportReasons {
  static const forListing = [
    ReportReason('fake', 'fake_listing', 'Fake listing or scam', 'The home does not exist or asks for money first'),
    ReportReason('price', 'wrong_price', 'Wrong price or hidden costs', 'The costs are not the ones shown'),
    ReportReason('unavailable', 'unavailable', 'Room not available', 'The owner says it is already taken'),
    // The server has no reason for photos, so this one is sent as a fake listing with a note in the details
    ReportReason('photos', 'fake_listing', "Photos don't match", 'The room looks different in real life'),
    ReportReason('other', 'other', 'Something else', 'Tell us in the details'),
  ];

  static const forUser = [
    ReportReason('abuse', 'harassment', 'Abuse or harassment', 'Rude, threatening or inappropriate messages'),
    ReportReason('fake_profile', 'fake_profile', 'Fake profile', 'This person is not who they say they are'),
    ReportReason('spam', 'spam', 'Spam', 'Unwanted or repeated messages'),
    ReportReason('other', 'other', 'Something else', 'Tell us in the details'),
  ];
}
