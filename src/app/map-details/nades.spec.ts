import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AgentEnum } from '@constants/agents';
import { NADE_PROVIDER } from '@data-access/supabase/nade.provider';
import { NadeProvider } from '@data-access/supabase/nade-provider.interface';
import { MapEnum } from '@models/map.model';
import { Nade, NadeStatus } from '@models/nade.model';
import { FAVORITE_NADES_KEY, FavoriteNadesFacade } from './favorite-nades.facade';
import { NadesFacade } from './nades.facade';
import { groupByTarget, isTypingTarget, parseAbility, parseAgent, stepIndex } from './nades.helper';

const nade = (id: string, target: { x: number; y: number }): Nade => ({
  id,
  map: MapEnum.ASCENT,
  position: { x: 10, y: 10 },
  target,
  metadata: { positionImg: '', aimImg: '', movements: [] },
  ability: 2,
  agent: AgentEnum.SOVA,
  status: NadeStatus.APPROVED,
  created_at: '',
});

describe('nades helper', () => {
  it('should group nades whose targets are close', () => {
    const groups = groupByTarget(
      [nade('a', { x: 50, y: 50 }), nade('b', { x: 51, y: 49 }), nade('c', { x: 80, y: 20 })],
      1.8,
    );

    expect(groups.map((g) => g.map((n) => n.id))).toEqual([['a', 'b'], ['c']]);
  });

  it('should read agents ignoring case and reject unknown ones', () => {
    expect(parseAgent('sova')).toBe(AgentEnum.SOVA);
    expect(parseAgent('nobody')).toBeNull();
    expect(parseAgent(null)).toBeNull();
  });

  it('should only keep ability slots that have lineups', () => {
    expect(parseAbility(AgentEnum.SOVA, '2')).toBe(2);
    expect(parseAbility(AgentEnum.ASTRA, '2')).toBeNull();
    expect(parseAbility(AgentEnum.SOVA, '7')).toBeNull();
    expect(parseAbility(null, '2')).toBeNull();
  });

  it('should wrap around when stepping', () => {
    expect(stepIndex(3, 2, 1)).toBe(0);
    expect(stepIndex(3, 0, -1)).toBe(2);
    expect(stepIndex(0, 0, 1)).toBe(-1);
  });

  it('should detect typing targets', () => {
    expect(isTypingTarget(document.createElement('input'))).toBe(true);
    expect(isTypingTarget(document.createElement('button'))).toBe(false);
    expect(isTypingTarget(null)).toBe(false);
  });
});

describe('FavoriteNadesFacade', () => {
  beforeEach(() => localStorage.clear());

  it('should toggle and persist favorites', () => {
    const facade = TestBed.inject(FavoriteNadesFacade);

    facade.toggle('a');
    expect(facade.favoriteIds().has('a')).toBe(true);
    expect(JSON.parse(localStorage.getItem(FAVORITE_NADES_KEY)!)).toEqual(['a']);

    facade.toggle('a');
    expect(facade.favoriteIds().has('a')).toBe(false);
  });

  it('should ignore a corrupt stored value', () => {
    localStorage.setItem(FAVORITE_NADES_KEY, '{oops');

    expect(TestBed.inject(FavoriteNadesFacade).favoriteIds().size).toBe(0);
  });
});

describe('NadesFacade', () => {
  const nades = [nade('a', { x: 50, y: 50 }), nade('b', { x: 50, y: 51 }), nade('c', { x: 90, y: 90 })];
  let facade: NadesFacade;

  beforeEach(() => {
    localStorage.clear();
    const provider: Partial<NadeProvider> = {
      getNades: () => of({ data: nades, error: null }),
    };
    TestBed.configureTestingModule({
      providers: [NadesFacade, { provide: NADE_PROVIDER, useValue: provider }],
    });
    facade = TestBed.inject(NadesFacade);
    facade.setMap(MapEnum.ASCENT);
    facade.restoreSelection('Sova', '2');
    TestBed.tick();
  });

  it('should restore a valid selection from the URL', () => {
    expect(facade.selectedAgent()).toBe(AgentEnum.SOVA);
    expect(facade.selectedAbility()).toBe(2);
    expect(facade.selectedAbilityInfo()?.name).toBeTruthy();
  });

  it('should show the first lineup of a picked spot and step through the others', () => {
    facade.toggleTargetGroup(facade.groupedTargets()[0]);
    expect(facade.selectedNade()?.id).toBe('a');

    facade.stepNade(1);
    expect(facade.selectedNade()?.id).toBe('b');

    facade.stepNade(1);
    expect(facade.selectedNade()?.id).toBe('a');

    facade.clearTarget();
    expect(facade.selectedNade()).toBeNull();
  });

  it('should only show favorites when asked, keeping the picked spot in sync', () => {
    facade.toggleFavorite(nades[1]);
    facade.toggleTargetGroup(facade.groupedTargets()[0]);
    facade.setOnlyFavorites(true);

    expect(facade.visibleNades().map((n) => n.id)).toEqual(['b']);
    expect(facade.selectedGroup()?.map((n) => n.id)).toEqual(['b']);
    expect(facade.selectedNade()?.id).toBe('b');
  });
});
