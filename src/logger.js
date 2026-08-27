const SERVICE_NAME = 'orders-api';

class Logger {
  constructor(defaultContext = {}) {
    this.defaultContext = defaultContext;
  }

  child(childContext = {}) {
    return new Logger({
      ...this.defaultContext,
      ...childContext,
    });
  }

  _log(level, msgOrContext, contextOrMsg) {
    let msg = '';
    let extraContext = {};

    if (typeof msgOrContext === 'string') {
      msg = msgOrContext;
      if (typeof contextOrMsg === 'object' && contextOrMsg !== null) {
        extraContext = contextOrMsg;
      }
    } else if (typeof msgOrContext === 'object' && msgOrContext !== null) {
      extraContext = msgOrContext;
      if (typeof contextOrMsg === 'string') {
        msg = contextOrMsg;
      } else if (extraContext.msg) {
        msg = extraContext.msg;
        delete extraContext.msg;
      }
    }

    const logObject = {
      ts: new Date().toISOString(),
      level,
      service: SERVICE_NAME,
      msg,
      ...this.defaultContext,
      ...extraContext,
    };

    const output = JSON.stringify(logObject);

    if (level === 'error') {
      console.error(output);
    } else {
      console.log(output);
    }
  }

  info(msgOrContext, contextOrMsg) {
    this._log('info', msgOrContext, contextOrMsg);
  }

  warn(msgOrContext, contextOrMsg) {
    this._log('warn', msgOrContext, contextOrMsg);
  }

  error(msgOrContext, contextOrMsg) {
    this._log('error', msgOrContext, contextOrMsg);
  }

  debug(msgOrContext, contextOrMsg) {
    this._log('debug', msgOrContext, contextOrMsg);
  }
}

const logger = new Logger();

module.exports = logger;

