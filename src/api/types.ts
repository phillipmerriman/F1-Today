/**
 * Types for the parts of the Jolpica (Ergast-compatible) F1 API this app uses.
 * The API returns every number as a string.
 */

export interface Location {
  lat: string;
  long: string;
  locality: string;
  country: string;
}

export interface Circuit {
  circuitId: string;
  url: string;
  circuitName: string;
  Location: Location;
}

export interface SessionTime {
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm:ssZ
}

export interface Race {
  season: string;
  round: string;
  url: string;
  raceName: string;
  Circuit: Circuit;
  date: string;
  time?: string;
  FirstPractice?: SessionTime;
  SecondPractice?: SessionTime;
  ThirdPractice?: SessionTime;
  Qualifying?: SessionTime;
  Sprint?: SessionTime;
  SprintQualifying?: SessionTime;
  /** The 2023 name for sprint qualifying. */
  SprintShootout?: SessionTime;
}

export interface Driver {
  driverId: string;
  permanentNumber?: string;
  code?: string;
  url: string;
  givenName: string;
  familyName: string;
  dateOfBirth?: string;
  nationality?: string;
}

export interface Constructor {
  constructorId: string;
  url: string;
  name: string;
  nationality?: string;
}

export interface FastestLap {
  rank?: string;
  lap?: string;
  Time?: { time: string };
}

export interface RaceResult {
  number: string;
  position: string;
  positionText: string;
  points: string;
  Driver: Driver;
  Constructor: Constructor;
  grid: string;
  laps: string;
  status: string;
  Time?: { millis?: string; time: string };
  FastestLap?: FastestLap;
}

export interface QualifyingResult {
  number: string;
  position: string;
  Driver: Driver;
  Constructor: Constructor;
  Q1?: string;
  Q2?: string;
  Q3?: string;
}

export interface DriverStanding {
  position?: string;
  positionText: string;
  points: string;
  wins: string;
  Driver: Driver;
  Constructors: Constructor[];
}

export interface ConstructorStanding {
  position?: string;
  positionText: string;
  points: string;
  wins: string;
  Constructor: Constructor;
}

export interface RaceWithResults extends Race {
  Results?: RaceResult[];
  SprintResults?: RaceResult[];
  QualifyingResults?: QualifyingResult[];
}

interface StandingsList<T> {
  season: string;
  round: string;
  DriverStandings?: T[];
  ConstructorStandings?: T[];
}

export interface MRResponse {
  MRData: {
    total: string;
    limit: string;
    offset: string;
    RaceTable?: { season?: string; round?: string; Races: RaceWithResults[] };
    StandingsTable?: {
      season?: string;
      round?: string;
      StandingsLists: StandingsList<DriverStanding & ConstructorStanding>[];
    };
  };
}
