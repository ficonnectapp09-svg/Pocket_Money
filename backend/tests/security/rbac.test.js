import { authorize } from '../../src/middleware/authorize.js';
import { authenticate } from '../../src/middleware/authenticate.js';
import { ROLES } from '../../src/constants/roles.js';
import { Manager } from '../../src/modules/manager/model/Manager.model.js';

describe('RBAC & Single-Manager Schema Security', () => {
  test('authorize allows matching role and blocks unauthorized role', () => {
    const middleware = authorize(ROLES.SUPER_ADMIN);
    let passedError = null;

    middleware({ user: { id: '1', role: ROLES.USER } }, {}, (err) => {
      passedError = err;
    });
    expect(passedError).toBeDefined();
    expect(passedError.statusCode).toBe(403);

    let okError = null;
    middleware({ user: { id: '1', role: ROLES.SUPER_ADMIN } }, {}, (err) => {
      okError = err;
    });
    expect(okError).toBeUndefined();
  });

  test('authenticate rejects missing Bearer token', async () => {
    let passedError = null;
    await authenticate({ headers: {} }, {}, (err) => {
      passedError = err;
    });
    expect(passedError).toBeDefined();
    expect(passedError.statusCode).toBe(401);
  });

  test('Manager schema enforces unique singletonKey for single-manager rule', () => {
    const singletonPath = Manager.schema.path('singletonKey');
    expect(singletonPath).toBeDefined();
    expect(singletonPath.options.unique).toBe(true);
    expect(singletonPath.options.immutable).toBe(true);
    expect(singletonPath.options.default).toBe('SINGLE_COMMON_MANAGER');
  });
});
