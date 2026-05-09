const React = require('react');
const { View } = require('react-native');

function MapView(props) {
  return React.createElement(View, props, props.children);
}

function Marker() {
  return null;
}

module.exports = MapView;
module.exports.Marker = Marker;
