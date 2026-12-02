/** Screen names and their parameters, so navigation calls are type-checked. */
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParamList = {
  List: undefined;
  Form: { id?: string }; // no id -> add, id -> edit that item
  Detail: { id: string };
};

export type ScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;
