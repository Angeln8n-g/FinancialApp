import React from 'react';
import {
  Modal,
  ModalProps,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from 'react-native';

export interface KeyboardAwareModalProps extends ModalProps {
  overlayStyle?: StyleProp<ViewStyle>;
  keyboardVerticalOffset?: number;
  children: React.ReactNode;
}

/**
 * Wrapper around React Native's Modal that handles soft keyboard avoidance reliably
 * across iOS and Android edge-to-edge windows (Expo SDK 57 / RN 0.86).
 */
export function KeyboardAwareModal({
  children,
  overlayStyle,
  keyboardVerticalOffset = 0,
  transparent = true,
  animationType = 'slide',
  statusBarTranslucent = true,
  navigationBarTranslucent = true,
  ...modalProps
}: KeyboardAwareModalProps) {
  return (
    <Modal
      transparent={transparent}
      animationType={animationType}
      statusBarTranslucent={statusBarTranslucent}
      navigationBarTranslucent={navigationBarTranslucent}
      {...modalProps}
    >
      <KeyboardAvoidingView
        style={[styles.defaultOverlay, overlayStyle]}
        behavior={Platform.OS === 'web' ? undefined : 'padding'}
        keyboardVerticalOffset={keyboardVerticalOffset}
      >
        {children}
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  defaultOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
});

export default KeyboardAwareModal;
