export interface LoginDefaults {
  email: string;
}

export const loginDefaults: LoginDefaults = {
  email: 'caro@opendaycare.com',
};

export interface ActivationDefaults {
  inviteCode: string;
  email: string;
  childName: string;
  childInitial: string;
  room: string;
}

export const activationDefaults: ActivationDefaults = {
  inviteCode: '7K4P9',
  email: 'lucia.fernandez@gmail.com',
  childName: 'Mateo',
  childInitial: 'M',
  room: 'Sala Soles',
};
