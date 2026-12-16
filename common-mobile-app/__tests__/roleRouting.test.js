// Unit test spec for Common Manager + User Mobile App role routing

describe('Common Mobile App Role Routing', () => {
  const resolveNavigatorByRole = (isAuthenticated, role) => {
    if (!isAuthenticated) return 'AuthNavigator';
    if (role === 'MANAGER') return 'ManagerNavigator';
    if (role === 'USER') return 'UserNavigator';
    throw new Error('Unsupported role for Common Mobile App');
  };

  test('routes unauthenticated users to AuthNavigator', () => {
    expect(resolveNavigatorByRole(false, null)).toBe('AuthNavigator');
  });

  test('routes MANAGER exclusively to ManagerNavigator', () => {
    expect(resolveNavigatorByRole(true, 'MANAGER')).toBe('ManagerNavigator');
  });

  test('routes USER exclusively to UserNavigator', () => {
    expect(resolveNavigatorByRole(true, 'USER')).toBe('UserNavigator');
  });

  test('rejects SUPER_ADMIN in Common Mobile App', () => {
    expect(() => resolveNavigatorByRole(true, 'SUPER_ADMIN')).toThrow('Unsupported role');
  });
});
