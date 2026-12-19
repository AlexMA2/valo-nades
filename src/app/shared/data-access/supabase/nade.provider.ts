import { InjectionToken, Provider } from '@angular/core';
import { NadeProvider } from './nade-provider.interface';
import { SupabaseNadeProvider } from './supabase';
import { LocalNadeProvider } from './supabase-local';
import { environment } from '@environments/environment';

export const NADE_PROVIDER = new InjectionToken<NadeProvider>('NadeProvider');

export const provideNadeProvider = (): Provider => {
  return {
    provide: NADE_PROVIDER,
    useClass: environment.useSupabase ? SupabaseNadeProvider : LocalNadeProvider,
  };
};
