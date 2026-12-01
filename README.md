# TravelIndia

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.2.2.

## UI and data stack

- Tailwind CSS v4 utilities are enabled through PostCSS; Preflight is omitted to preserve the existing site-wide CSS.
- Angular Material components use the shared green theme, with Angular CDK overlays for the account menu.
- Angular Signals manage local UI state and bridge the RxJS authentication stream.
- RxJS remains the HTTP and async primitive; TanStack Query for Angular manages and caches homepage server data.
- Admin pages are not migrated to these UI components.

## Admin image uploads

Image uploads send `file`, `folder`, and a normalized entity `slug` as multipart form data. The upload response's `data.s3Key` is saved in the existing image/icon field on the create or update request; `data.imageUrl` is kept for URL-based previews and display APIs.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
