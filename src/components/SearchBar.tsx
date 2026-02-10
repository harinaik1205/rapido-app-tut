import {Pressable, TextInput} from 'react-native';
import React from 'react';
import {useNavigation} from '@react-navigation/native';
import ROUTES from '@navigation/routes/ROUTES';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  placeholder = 'where are you going',
}) => {
  const navigation = useNavigation();

  return (
    <Pressable
      onPress={() => navigation.navigate(ROUTES.SEARCH)}
      className="flex-row items-center rounded-xl px-3 py-2 bg-white border border-gray-300"
      style={{
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 4,
        shadowOffset: {width: 0, height: 2},
        elevation: 2,
      }}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        className="flex-1 text-base text-gray-800"
        placeholderTextColor={'#9ca3af'}
      />
    </Pressable>
  );
};

export default SearchBar;
