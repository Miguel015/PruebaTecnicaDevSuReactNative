import React from 'react';
import renderer from 'react-test-renderer';

jest.mock('react-native', () => {
  const React = require('react');
  type Props = Record<string, unknown> & { children?: React.ReactNode };
  return {
    View: (props: Props) => {
      const { children, ...rest } = props;
      return React.createElement('View', rest as Record<string, unknown>, children);
    },
    Text: (props: Props) => {
      const { children, ...rest } = props;
      return React.createElement('Text', rest as Record<string, unknown>, children);
    },
    TouchableOpacity: (props: Props) => {
      const { children, ...rest } = props;
      return React.createElement('TouchableOpacity', rest as Record<string, unknown>, children);
    },
    StyleSheet: { create: () => ({}) }
  };
});

import { ProductItem } from '../features/products/components/ProductItem';

test('ProductItem renders', () => {
  const tree = renderer.create(<ProductItem item={{ id: '1', name: 'Test', description: '', logo: '', date_release: '', date_revision: '' }} onPress={() => {}} />).toJSON();
  expect(tree).toBeTruthy();
});

test('ProductItem onPress calls handler', () => {
  const onPress = jest.fn();
  const inst = renderer.create(<ProductItem item={{ id: '1', name: 'Test', description: '', logo: '', date_release: '', date_revision: '' }} onPress={onPress} />);
  const root = inst.root;
  const touch = root.findByType('TouchableOpacity' as any);
  touch.props.onPress();
  expect(onPress).toHaveBeenCalledWith('1');
});
