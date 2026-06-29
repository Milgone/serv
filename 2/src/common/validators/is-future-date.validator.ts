import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';

export function IsFutureDate(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isFutureDate',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: string) {
          return Boolean(value && new Date(value).getTime() > Date.now());
        },
        defaultMessage(args: ValidationArguments) {
          return `${args.property} должен быть датой в будущем`;
        },
      },
    });
  };
}
