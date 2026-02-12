// All ad content for popup generation

export const adTitles = [
    'URGENT WARNING',
    'System Alert',
    'You Won!',
    'Security Notice',
    'Special Offer!!!',
    'Action Required',
    'Notification',
    'Important Update',
    'Congratulations!',
    'WARNING',
    'ALERT',
    'FYI (For Your Infection)',
    '⚠ Critical',
    'Free Download',
    'Hot Deal',
    'Limited Time!',
    'Act Now!',
    'Don\'t Miss Out',
    'Your Computer Said Hi',
    'Oops!',
];

export const adTexts = [
    // Hot ___ in your area
    'HOT BUGS IN YOUR AREA\nMemory leaks want YOU',
    'HOT NULL POINTERS NEAR YOU\nThey\'re unhandled and unstable',
    'SINGLE EXCEPTIONS WAITING\nDon\'t catch alone',
    'LOCAL RUNTIME ERRORS\nCrashing TONIGHT',
    'LONELY THREADS IN YOUR PROCESS\nThey need joining',

    // Tech body shame
    'COMPILER DYSFUNCTION?\nCan\'t get it to build?\nDoctors HATE this flag',
    'LAST LONGER THAN 30 FRAMES\nBoost your performance instantly',
    'INCREASE YOUR STACK SIZE\nFeel fuller. Deeper. Safer.',
    'SLOW EXECUTION SPEED?\nIt\'s not your fault',
    'WEAK REFERENCE?\nStrengthen your pointers today',

    // Fake malware
    'FREE PC SCAN (URGENT)\n1,432 issues found',
    'YOU ARE NOT PROTECTED\nFirewall expired 0 days ago',
    'SYSTEM REGRET DETECTED\nClean now?',
    'DRIVERS WANT ATTENTION\nUpdate emotionally',
    '47 VIRUSES FOUND\n(and they\'re lonely)',

    // Sleazy wordplay
    'XXXML FILES DETECTED\nMarkup you shouldn\'t open at work',
    'HOT SCRIPTS LOADING\nThey run automatically',
    'NAUGHTY PACKETS INTERCEPTED\nSomeone is watching',
    'YOUR DNS IS SHOWING\nCover yourself',
    'UNPROTECTED PORTS DETECTED\nAnyone can enter',

    // Absurd / meta
    'FREE RAM DOWNLOAD\n500% More Memory!',
    'NIGERIAN SERVER PRINCE\nNeeds your SSH keys',
    'YOUR CACHE HAS BEEN INVALIDATED\n(Emotionally)',
    'CONGRATULATIONS!\nYou\'re the 1,000,000th Segfault!',
    'ONE WEIRD TRICK\nDatabases HATE',

    // Existential (late game)
    'THIS WILL NEVER END\nBut click anyway',
    'UNSUBSCRIBE FAILED\nTry again later',
    'ARE YOU STILL THERE?\nWe are.',
    'YOU\'RE DOING GREAT\nJust keep clicking',
    'HELP IS NOT COMING\nBut here\'s a coupon',
    'CLOSING THIS WON\'T HELP\nNothing will',
    'ERROR: HOPE NOT FOUND\n404',
    'YOU CLICKED "NOT INTERESTED" 12 TIMES\nIt didn\'t work',
    'WOULD YOU LIKE TO\nUNSUBSCRIBE FROM EXISTENCE?',
    'YOUR FREE TRIAL OF\nREALITY HAS EXPIRED',
];

export const dismissButtons = [
    'Close',
    'Dismiss',
    'Not Interested',
    'Unsubscribe',
    'Leave',
    'Exit',
    'Done',
    'No Thanks',
    'Cancel',
    'Go Away',
    'Reset',
    'Decline',
    'Skip',
    'Ignore',
    'Maybe Later',
    'Not Now',
    'Hard Pass',
    'Nope',
    'Why Am I Seeing This',
    'No Really Stop',
    'Make It Go Away',
    'I Beg You',
    'Please',
];

export const trickButtons = [
    'Learn More',
    'Subscribe',
    'Accept',
    'Continue',
    'Yes Please',
    'Download Now',
    'Claim Prize',
    'Install',
    'Agree',
    'Open',
    'Run .exe',
    'Trust Me',
    'Click Here',
    'OK',
    'Send Feedback',
    'Opt In',
];

export const brokenButtonResponses = [
    // Text that flashes on the button after it fails
    'LOL NO',
    'NOPE',
    'ERROR',
    'TRY AGAIN',
    '???',
    'DENIED',
    'HA',
    'NICE TRY',
    ':)',
    'NO.',
    '...',
    'REALLY?',
    'LMAO',
];

// Pick a random item from an array
export function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}
