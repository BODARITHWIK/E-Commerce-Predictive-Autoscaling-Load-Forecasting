const db = require('../shared/db')
const { buildResponse, parseBody, getUserFromEvent } = require('../shared/utils')

/**
 * AWS Lambda Handler for Auth Microservice
 */
exports.handler = async (event, context) => {
  const httpMethod = event.httpMethod || event.requestContext?.http?.method || 'GET'
  const path = event.path || event.requestContext?.http?.path || '/auth/me'

  if (httpMethod === 'OPTIONS') {
    return buildResponse(200, { status: 'OK' }, {}, event)
  }

  try {
    // 1. POST /auth/login
    if (httpMethod === 'POST' && (path.endsWith('/login') || path === '/auth/login')) {
      const { email, password } = parseBody(event)

      if (!email || !password) {
        return buildResponse(400, { success: false, message: 'Email and password are required.' }, {}, event)
      }

      const user = await db.findUserByEmail(email)

      if (!user) {
        const newUser = await db.createUser({
          name: email.split('@')[0],
          email,
          passwordHash: password,
          role: email.includes('admin') ? 'admin' : 'user'
        })
        const token = Buffer.from(JSON.stringify(newUser)).toString('base64')
        return buildResponse(200, {
          success: true,
          message: 'Account created and logged in successfully',
          token: `Bearer ${token}`,
          user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role, phone: newUser.phone, address: newUser.address }
        }, {}, event)
      }

      if (user.passwordHash !== password) {
        return buildResponse(401, { success: false, message: 'Invalid credentials.' }, {}, event)
      }

      const token = Buffer.from(JSON.stringify(user)).toString('base64')
      return buildResponse(200, {
        success: true,
        message: 'Login successful',
        token: `Bearer ${token}`,
        user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone, address: user.address }
      }, {}, event)
    }

    // 2. POST /auth/register
    if (httpMethod === 'POST' && (path.endsWith('/register') || path === '/auth/register')) {
      const { name, email, password, phone } = parseBody(event)

      if (!email || !password || !name) {
        return buildResponse(400, { success: false, message: 'Name, email, and password are required.' }, {}, event)
      }

      const existing = await db.findUserByEmail(email)
      if (existing) {
        return buildResponse(400, { success: false, message: 'User with this email already exists.' }, {}, event)
      }

      const newUser = await db.createUser({
        name,
        email,
        phone: phone || '+91 63009933175',
        passwordHash: password,
        role: email.includes('admin') ? 'admin' : 'user'
      })

      const token = Buffer.from(JSON.stringify(newUser)).toString('base64')
      return buildResponse(201, {
        success: true,
        message: 'Registration successful',
        token: `Bearer ${token}`,
        user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role, phone: newUser.phone }
      }, {}, event)
    }

    // 3. GET /auth/me
    if (httpMethod === 'GET' && (path.endsWith('/me') || path === '/auth/me')) {
      const currentUser = getUserFromEvent(event)
      if (!currentUser) {
        const demoUser = db.users[1]
        return buildResponse(200, {
          success: true,
          user: { id: demoUser.id, name: demoUser.name, email: demoUser.email, role: demoUser.role, phone: demoUser.phone, address: demoUser.address }
        }, {}, event)
      }

      const user = (await db.findUserById(currentUser.id)) || currentUser
      return buildResponse(200, {
        success: true,
        user: { id: user.id, name: user.name, email: user.email, role: user.role || 'user', phone: user.phone, address: user.address }
      }, {}, event)
    }

    // 4. PUT /auth/profile
    if ((httpMethod === 'PUT' || httpMethod === 'POST') && path.includes('/profile')) {
      const currentUser = getUserFromEvent(event)
      const userId = currentUser?.id || 'usr-2'
      const body = parseBody(event)

      const updated = await db.updateUserProfile(userId, body)
      return buildResponse(200, {
        success: true,
        message: 'User profile updated successfully',
        user: updated
      }, {}, event)
    }

    // 5. POST /auth/send-otp
    if (httpMethod === 'POST' && path.endsWith('/send-otp')) {
      const { contact, role = 'user' } = parseBody(event)
      if (!contact) {
        return buildResponse(400, { success: false, message: 'Contact is required' }, {}, event)
      }
      const code = Math.floor(100000 + Math.random() * 900000).toString()
      db.setOtp(contact, code, role)
      return buildResponse(200, {
        success: true,
        message: `OTP sent successfully to ${contact}`,
        code
      }, {}, event)
    }

    // 6. POST /auth/verify-otp
    if (httpMethod === 'POST' && path.endsWith('/verify-otp')) {
      const { contact, code } = parseBody(event)
      const res = db.verifyOtp(contact, code)
      if (!res.valid) {
        return buildResponse(400, { success: false, message: res.message }, {}, event)
      }
      return buildResponse(200, {
        success: true,
        message: 'OTP verified successfully',
        session: res.session
      }, {}, event)
    }

    return buildResponse(404, { success: false, message: 'Route not found in auth microservice' }, {}, event)
  } catch (err) {
    return buildResponse(500, { success: false, message: 'Internal Server Error', error: err.message }, {}, event)
  }
}
