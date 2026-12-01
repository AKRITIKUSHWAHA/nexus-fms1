import { Linking, Platform, Share, Alert } from 'react-native';

/**
 * Initiates a native phone call to the customer/resident.
 */
export async function makePhoneCall(phoneNumber?: string | null): Promise<void> {
  if (!phoneNumber || !phoneNumber.trim()) {
    Alert.alert('No Phone Number', 'No contact phone number is available for this record.');
    return;
  }
  const cleanNumber = phoneNumber.replace(/[^0-9+]/g, '');
  const url = `tel:${cleanNumber}`;
  try {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert('Unable to Call', `Cannot make phone calls on this device: ${phoneNumber}`);
    }
  } catch (err) {
    console.warn('[NativeActions] Call failed:', err);
    Alert.alert('Call Error', 'Could not open phone dialer.');
  }
}

/**
 * Opens native map navigation (Apple Maps on iOS, Google Maps/Geo intent on Android).
 */
export async function openMapsNavigation(address?: string | null): Promise<void> {
  if (!address || !address.trim()) {
    Alert.alert('No Address', 'No property address is available for this job.');
    return;
  }
  const encodedAddress = encodeURIComponent(address.trim());
  
  const mapUrl = Platform.select({
    ios: `maps:0,0?q=${encodedAddress}`,
    android: `geo:0,0?q=${encodedAddress}`,
    default: `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`,
  });

  try {
    const supported = await Linking.canOpenURL(mapUrl);
    if (supported) {
      await Linking.openURL(mapUrl);
    } else {
      // Fallback to browser web map
      await Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodedAddress}`);
    }
  } catch (err) {
    console.warn('[NativeActions] Maps failed:', err);
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodedAddress}`);
  }
}

/**
 * Shares a public booking or quote link via native Share dialog.
 */
export async function shareLink(title: string, url: string, message?: string): Promise<void> {
  try {
    const shareMessage = message ? `${message}\n\n${url}` : url;
    await Share.share(
      {
        title,
        message: shareMessage,
        url: Platform.OS === 'ios' ? url : undefined,
      },
      {
        dialogTitle: title,
        subject: title,
      }
    );
  } catch (err) {
    console.warn('[NativeActions] Share failed:', err);
  }
}
