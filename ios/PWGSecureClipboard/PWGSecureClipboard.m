#import <React/RCTBridgeModule.h>
#import <UIKit/UIKit.h>

/**
 * Copies passwords to the general pasteboard as local-only (excluded from
 * Universal Clipboard / Handoff) with a system-enforced expiry, and clears them
 * later only if the pasteboard has not changed since (compared by changeCount,
 * so the pasteboard content is never read and no paste prompt appears).
 */
@interface PWGSecureClipboard : NSObject <RCTBridgeModule>
@end

@implementation PWGSecureClipboard

RCT_EXPORT_MODULE(PWGSecureClipboard)

+ (BOOL)requiresMainQueueSetup
{
  return NO;
}

- (dispatch_queue_t)methodQueue
{
  return dispatch_get_main_queue();
}

RCT_EXPORT_METHOD(copy:(NSString *)text
                  ttlSeconds:(double)ttlSeconds
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)
{
  @try {
    UIPasteboard *pasteboard = [UIPasteboard generalPasteboard];
    NSMutableDictionary<UIPasteboardOption, id> *options =
        [@{UIPasteboardOptionLocalOnly : @YES} mutableCopy];
    if (ttlSeconds > 0) {
      options[UIPasteboardOptionExpirationDate] = [NSDate dateWithTimeIntervalSinceNow:ttlSeconds];
    }
    [pasteboard setItems:@[ @{@"public.utf8-plain-text" : text} ] options:options];
    resolve([NSString stringWithFormat:@"%ld", (long)pasteboard.changeCount]);
  } @catch (NSException *exception) {
    reject(@"E_CLIPBOARD_WRITE", exception.reason ?: @"Could not write to the pasteboard", nil);
  }
}

RCT_EXPORT_METHOD(clearIfUnchanged:(NSString *)token
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)
{
  UIPasteboard *pasteboard = [UIPasteboard generalPasteboard];
  NSString *current = [NSString stringWithFormat:@"%ld", (long)pasteboard.changeCount];
  if ([current isEqualToString:token]) {
    [pasteboard setItems:@[] options:@{}];
    resolve(@YES);
  } else {
    resolve(@NO);
  }
}

@end
